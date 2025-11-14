import puppeteer from 'puppeteer';
import dotenv from 'dotenv';

dotenv.config();

// Device emulation presets
const DEVICE_PRESETS = {
  desktop: {
    width: 1920,
    height: 1080,
    deviceScaleFactor: 1,
    isMobile: false
  },
  tablet: {
    width: 768,
    height: 1024,
    deviceScaleFactor: 2,
    isMobile: true
  },
  mobile: {
    width: 375,
    height: 667,
    deviceScaleFactor: 2,
    isMobile: true
  }
};

class ScreenshotService {
  constructor() {
    this.browser = null;
    this.timeout = parseInt(process.env.SCREENSHOT_TIMEOUT) || 30000;
  }

  /**
   * Initialize browser instance
   */
  async initBrowser() {
    if (!this.browser) {
      const args = [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ];

      const launchOptions = {
        headless: 'new',
        args,
        timeout: this.timeout
      };

      // Use custom executable path if provided (for production)
      if (process.env.PUPPETEER_EXECUTABLE_PATH) {
        launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
      }

      this.browser = await puppeteer.launch(launchOptions);
      console.log('✓ Browser initialized');
    }
    return this.browser;
  }

  /**
   * Validate URL format and security
   */
  validateUrl(url) {
    if (!url || typeof url !== 'string') {
      throw new Error('URL is required and must be a string');
    }

    // Parse URL
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch (error) {
      throw new Error('Invalid URL format');
    }

    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error('Only HTTP and HTTPS protocols are allowed');
    }

    // Block localhost and internal IPs for security
    const hostname = parsedUrl.hostname.toLowerCase();
    const blockedHosts = [
      'localhost',
      '127.0.0.1',
      '0.0.0.0',
      '::1',
      '10.',
      '172.16.',
      '192.168.'
    ];

    if (blockedHosts.some(blocked => hostname.includes(blocked))) {
      throw new Error('Cannot capture screenshots of localhost or internal IPs');
    }

    return url;
  }

  /**
   * Capture screenshot with options
   */
  async captureScreenshot(url, options = {}) {
    const {
      format = 'png',
      width,
      height,
      fullPage = false,
      device = 'desktop',
      quality = 80,
      waitUntil = 'networkidle2',
      delay = 0
    } = options;

    // Validate URL
    this.validateUrl(url);

    // Validate format
    const validFormats = ['png', 'jpg', 'jpeg', 'pdf', 'webp'];
    if (!validFormats.includes(format.toLowerCase())) {
      throw new Error(`Invalid format. Allowed: ${validFormats.join(', ')}`);
    }

    // Initialize browser if needed
    await this.initBrowser();

    // Create new page
    const page = await this.browser.newPage();

    try {
      // Set viewport based on device preset or custom dimensions
      let viewport;
      if (width && height) {
        viewport = {
          width: parseInt(width),
          height: parseInt(height),
          deviceScaleFactor: 1
        };
      } else if (DEVICE_PRESETS[device]) {
        viewport = DEVICE_PRESETS[device];
      } else {
        viewport = DEVICE_PRESETS.desktop;
      }

      await page.setViewport(viewport);

      // Set user agent
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      );

      // Navigate to URL with timeout
      await page.goto(url, {
        waitUntil,
        timeout: this.timeout
      });

      // Optional delay for dynamic content
      if (delay > 0) {
        await page.waitForTimeout(Math.min(delay, 5000)); // Max 5 seconds
      }

      // Capture screenshot based on format
      let screenshot;
      const screenshotOptions = {
        fullPage,
        type: format === 'jpg' || format === 'jpeg' ? 'jpeg' : format
      };

      if (format === 'pdf') {
        screenshot = await page.pdf({
          format: 'A4',
          printBackground: true,
          margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
        });
      } else {
        // Add quality for jpeg/webp
        if (format === 'jpg' || format === 'jpeg' || format === 'webp') {
          screenshotOptions.quality = parseInt(quality);
        }
        screenshot = await page.screenshot(screenshotOptions);
      }

      await page.close();

      return {
        success: true,
        screenshot,
        format,
        size: screenshot.length
      };
    } catch (error) {
      await page.close();

      // Handle specific errors
      if (error.message.includes('timeout')) {
        throw new Error('Screenshot capture timed out. The page took too long to load.');
      }

      if (error.message.includes('net::ERR')) {
        throw new Error('Failed to load the URL. Please check if the URL is accessible.');
      }

      throw error;
    }
  }

  /**
   * Close browser instance
   */
  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      console.log('✓ Browser closed');
    }
  }

  /**
   * Health check - verify browser can be launched
   */
  async healthCheck() {
    try {
      await this.initBrowser();
      return { status: 'ok', browser: 'ready' };
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  }
}

// Export singleton instance
export default new ScreenshotService();
