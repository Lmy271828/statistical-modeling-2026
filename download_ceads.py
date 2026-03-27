"""
CEADS 省级碳排放数据获取指引
============================

CEADS (中国碳核算数据库) 网站使用 JavaScript 动态加载下载链接，
无法通过简单的 HTTP 请求获取 xlsx 文件。

请按以下方法之一获取数据后放入 data/raw/ceads/ 目录：

方法一（推荐，最简单）：
  1. 打开浏览器，访问 https://ceads.net/data/province/
  2. 找到 "Province reference CO2 emissions 1997-2022" 条目
  3. 点击下载按钮，保存 xlsx 文件
  4. 将文件移动到项目的 data/raw/ceads/ 目录

方法二（逐年下载）：
  1. 打开 https://ceads.net/data/province/by_sectoral_accounting/Provincial/
  2. 逐年点击下载 (1997-2022)
  3. 将所有文件放入 data/raw/ceads/ 目录

方法三（程序化 - 需要安装 selenium）：
  运行本脚本，将自动打开浏览器并尝试获取下载链接
  > pip install selenium webdriver-manager
  > python download_ceads.py

数据文件格式要求：
  - 支持 xlsx 和 csv 格式
  - 支持多种表头布局，程序会自动识别
  - 省份名称支持中英文自动映射
"""

import sys
import os
from pathlib import Path

sys.path.insert(0, os.path.dirname(__file__))
import config


def download_with_selenium():
    """使用 Selenium 自动化浏览器获取 CEADS 下载链接"""
    try:
        from selenium import webdriver
        from selenium.webdriver.chrome.options import Options
        from selenium.webdriver.chrome.service import Service
        from selenium.webdriver.common.by import By
        from selenium.webdriver.support.ui import WebDriverWait
        from selenium.webdriver.support import expected_conditions as EC
    except ImportError:
        print("需要安装 selenium：pip install selenium webdriver-manager")
        return False

    try:
        from webdriver_manager.chrome import ChromeDriverManager
        service = Service(ChromeDriverManager().install())
    except ImportError:
        service = None

    options = Options()
    prefs = {
        "download.default_directory": str(config.DATA_RAW_CEADS.resolve()),
        "download.prompt_for_download": False,
    }
    options.add_experimental_option("prefs", prefs)

    try:
        if service:
            driver = webdriver.Chrome(service=service, options=options)
        else:
            driver = webdriver.Chrome(options=options)
    except Exception as e:
        print(f"无法启动 Chrome 浏览器: {e}")
        print("请确保已安装 Chrome 浏览器和 chromedriver")
        return False

    urls_to_try = [
        "https://ceads.net/data/province/",
        "https://www.ceads.net.cn/data/province/",
    ]

    try:
        for page_url in urls_to_try:
            print(f"访问 {page_url} ...")
            driver.get(page_url)
            WebDriverWait(driver, 15).until(
                EC.presence_of_element_located((By.TAG_NAME, "body"))
            )
            import time
            time.sleep(5)

            links = driver.find_elements(By.TAG_NAME, "a")
            download_links = []
            for link in links:
                href = link.get_attribute("href") or ""
                text = link.text.strip()
                if any(ext in href.lower() for ext in [".xlsx", ".csv", ".xls"]):
                    download_links.append((text, href))
                elif "download" in href.lower() or "download" in text.lower():
                    download_links.append((text, href))
                elif "reference" in text.lower() and "co2" in text.lower():
                    download_links.append((text, href))

            if download_links:
                print(f"\n找到 {len(download_links)} 个潜在下载链接:")
                for text, href in download_links:
                    print(f"  [{text}] -> {href}")

                for text, href in download_links:
                    if "reference" in text.lower() or "1997" in text:
                        print(f"\n正在下载: {href}")
                        driver.get(href)
                        time.sleep(10)
                        break
                return True
            else:
                print(f"  在 {page_url} 未找到下载链接")

    except Exception as e:
        print(f"Selenium 操作失败: {e}")
    finally:
        driver.quit()

    return False


def create_manual_guide():
    """生成手动下载指引"""
    target_dir = config.DATA_RAW_CEADS
    print("=" * 65)
    print("  CEADS 省级碳排放数据 —— 手动下载指引")
    print("=" * 65)
    print()
    print("请按以下步骤操作：")
    print()
    print("1. 在浏览器中打开:")
    print("   https://ceads.net/data/province/")
    print()
    print("2. 找到并下载以下数据集:")
    print("   - 'Province reference CO2 emissions 1997-2022' (表观碳排放)")
    print("   - 或逐年下载 'Emission Inventories for 30 Provinces'")
    print()
    print(f"3. 将下载的文件放入以下目录:")
    print(f"   {target_dir}")
    print()
    print("4. 然后运行数据准备脚本:")
    print("   python src/data_collection.py")
    print()
    print("=" * 65)
    print()
    print("支持的文件格式: .xlsx, .csv")
    print("程序会自动识别省份名称（中英文均可）和数据布局")
    print()

    existing = list(target_dir.glob("*.xlsx")) + list(target_dir.glob("*.csv"))
    if existing:
        print(f"当前目录已有 {len(existing)} 个数据文件:")
        for f in existing:
            print(f"  {f.name} ({f.stat().st_size / 1024:.1f} KB)")
    else:
        print("当前目录为空，尚无数据文件。")


if __name__ == "__main__":
    if "--selenium" in sys.argv:
        print("尝试使用 Selenium 自动下载...")
        if not download_with_selenium():
            print("\n自动下载失败，请参考手动指引：\n")
            create_manual_guide()
    else:
        create_manual_guide()
        print("\n提示: 添加 --selenium 参数可尝试自动下载:")
        print("  python download_ceads.py --selenium")
