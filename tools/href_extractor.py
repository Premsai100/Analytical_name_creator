
import os
from playwright.sync_api import sync_playwright
from langchain.tools import tool

@tool
def run(url: str):
    """
    Extracts semantic 'Analytical Names' and interaction data from a given URL.
    Use this tool when you need to understand the UI structure and clickable 
    elements of a webpage for analytics auditing.
    """
    js_file_path = os.path.join(os.path.dirname(__file__), 'helper.js')
    with open(js_file_path, 'r', encoding='utf-8') as f:
        js_code = f.read()

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        context = browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        page = context.new_page()
        try:
            page.goto(url, wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(2000) 
            page_data = page.evaluate(js_code)
            print(page_data)
            return page_data
        except Exception as e:
            return f"Error during extraction: {str(e)}"
        finally:
            browser.close()