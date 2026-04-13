from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto('http://localhost:5173')
    
    # Wait for the app to load
    page.wait_for_load_state('networkidle')
    
    # Take a screenshot to see what's currently rendered
    page.screenshot(path='/tmp/dashboard_initial.png', full_page=True)
    
    # Try to find elements to log their state
    try:
        no_data_heading = page.locator('h2:has-text("No Data Available")').is_visible()
        print(f"No Data Available screen visible: {no_data_heading}")
    except Exception as e:
        print(f"Error checking no data screen: {e}")
        
    print("Capturing console logs...")
    
    browser.close()
