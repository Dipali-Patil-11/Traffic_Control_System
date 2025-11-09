import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By

# Note: This test requires a running instance of the application.
# It also requires that 'chromedriver' is installed and in your system's PATH.

@pytest.fixture
def browser():
    """Setup the Selenium WebDriver."""
    chrome_options = Options()
    chrome_options.add_argument("--headless")  # Run in headless mode for CI/CD environments
    driver = webdriver.Chrome(options=chrome_options)
    yield driver
    driver.quit()

def test_app_title(browser):
    """Test that the main page loads and has the correct title."""
    browser.get("http://127.0.0.1:5000/")  # Assumes the app is running on the default port
    assert "AI Traffic System" in browser.title

def test_theme_switcher(browser):
    """Test that the theme switcher toggles between dark and light modes."""
    browser.get("http://127.0.0.1:5000/")
    
    theme_toggle_button = browser.find_element(By.ID, "theme-toggle")
    html_element = browser.find_element(By.TAG_NAME, "html")

    # 1. Check initial state (should be dark)
    assert html_element.get_attribute("data-theme") == "dark"

    # 2. Click to switch to light mode
    theme_toggle_button.click()
    assert html_element.get_attribute("data-theme") == "light"

    # 3. Click again to switch back to dark mode
    theme_toggle_button.click()
    assert html_element.get_attribute("data-theme") == "dark"