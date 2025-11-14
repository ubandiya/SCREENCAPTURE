import Layout from '../components/Layout';
import { useState } from 'react';

export default function Docs() {
  const [activeTab, setActiveTab] = useState('quickstart');

  const codeExamples = {
    curl: `curl -X POST https://api.screencapture.app/api/v1/screenshot \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com",
    "format": "png",
    "width": 1920,
    "height": 1080,
    "fullPage": false,
    "device": "desktop"
  }' \\
  --output screenshot.png`,
    javascript: `const response = await fetch('https://api.screencapture.app/api/v1/screenshot', {
  method: 'POST',
  headers: {
    'X-API-Key': 'YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    url: 'https://example.com',
    format: 'png',
    width: 1920,
    height: 1080,
    fullPage: false,
    device: 'desktop'
  })
});

const screenshot = await response.blob();
// Save or process the screenshot`,
    python: `import requests

response = requests.post(
    'https://api.screencapture.app/api/v1/screenshot',
    headers={'X-API-Key': 'YOUR_API_KEY'},
    json={
        'url': 'https://example.com',
        'format': 'png',
        'width': 1920,
        'height': 1080,
        'fullPage': False,
        'device': 'desktop'
    }
)

with open('screenshot.png', 'wb') as f:
    f.write(response.content)`
  };

  return (
    <Layout title="Documentation - ScreenCapture API">
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">API Documentation</h1>
              <p className="text-xl text-gray-600">
                Everything you need to integrate ScreenCapture API
              </p>
            </div>

            {/* Getting Started */}
            <section className="card mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Getting Started</h2>

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">1. Get your API Key</h3>
                  <p className="text-gray-600">
                    Sign up for a free account and get your API key from the dashboard.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">2. Make your first request</h3>
                  <p className="text-gray-600 mb-3">
                    Use your API key to authenticate requests. Include it in the X-API-Key header.
                  </p>

                  <div className="space-y-2">
                    <div className="flex space-x-2">
                      {Object.keys(codeExamples).map((lang) => (
                        <button
                          key={lang}
                          onClick={() => setActiveTab(lang)}
                          className={`px-4 py-2 rounded font-medium ${
                            activeTab === lang
                              ? 'bg-gray-900 text-white'
                              : 'bg-gray-200 text-gray-700'
                          }`}
                        >
                          {lang.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    <div className="code-block">
                      <pre className="text-sm overflow-x-auto">
                        <code>{codeExamples[activeTab]}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* API Reference */}
            <section className="card mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">API Reference</h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    POST /api/v1/screenshot
                  </h3>
                  <p className="text-gray-600 mb-3">Capture a screenshot of a webpage.</p>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">Request Body</h4>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-300">
                          <th className="text-left py-2">Parameter</th>
                          <th className="text-left py-2">Type</th>
                          <th className="text-left py-2">Required</th>
                          <th className="text-left py-2">Description</th>
                        </tr>
                      </thead>
                      <tbody className="text-gray-600">
                        <tr className="border-b border-gray-200">
                          <td className="py-2 font-mono">url</td>
                          <td>string</td>
                          <td>Yes</td>
                          <td>The URL to capture</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                          <td className="py-2 font-mono">format</td>
                          <td>string</td>
                          <td>No</td>
                          <td>png, jpg, pdf, webp (default: png)</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                          <td className="py-2 font-mono">width</td>
                          <td>number</td>
                          <td>No</td>
                          <td>Width in pixels (100-3840)</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                          <td className="py-2 font-mono">height</td>
                          <td>number</td>
                          <td>No</td>
                          <td>Height in pixels (100-2160)</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                          <td className="py-2 font-mono">fullPage</td>
                          <td>boolean</td>
                          <td>No</td>
                          <td>Capture full scrollable page (default: false)</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                          <td className="py-2 font-mono">device</td>
                          <td>string</td>
                          <td>No</td>
                          <td>desktop, tablet, mobile (default: desktop)</td>
                        </tr>
                        <tr>
                          <td className="py-2 font-mono">quality</td>
                          <td>number</td>
                          <td>No</td>
                          <td>Image quality 0-100 (default: 80)</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Response</h4>
                  <p className="text-gray-600 mb-2">
                    Returns the screenshot as binary data with appropriate Content-Type header.
                  </p>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2"><strong>Headers:</strong></p>
                    <ul className="text-sm text-gray-600 space-y-1 font-mono">
                      <li>Content-Type: image/png</li>
                      <li>X-Credits-Used: 1</li>
                      <li>X-Remaining-Monthly: 99</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Error Codes */}
            <section className="card mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Error Codes</h2>

              <div className="space-y-3">
                <div className="bg-gray-50 p-3 rounded">
                  <code className="text-red-600 font-semibold">400 - INVALID_URL</code>
                  <p className="text-gray-600 text-sm mt-1">The provided URL is invalid or inaccessible</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <code className="text-red-600 font-semibold">401 - INVALID_API_KEY</code>
                  <p className="text-gray-600 text-sm mt-1">Invalid or missing API key</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <code className="text-red-600 font-semibold">429 - RATE_LIMIT_EXCEEDED</code>
                  <p className="text-gray-600 text-sm mt-1">Rate limit exceeded, wait before retrying</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <code className="text-red-600 font-semibold">500 - SCREENSHOT_FAILED</code>
                  <p className="text-gray-600 text-sm mt-1">Failed to capture screenshot</p>
                </div>
              </div>
            </section>

            {/* Rate Limits */}
            <section className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Rate Limits</h2>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="text-left py-2">Plan</th>
                      <th className="text-left py-2">Monthly Limit</th>
                      <th className="text-left py-2">Hourly Limit</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-600">
                    <tr className="border-b border-gray-200">
                      <td className="py-2 font-semibold">Free</td>
                      <td>100</td>
                      <td>10/hour</td>
                    </tr>
                    <tr className="border-b border-gray-200">
                      <td className="py-2 font-semibold">Starter</td>
                      <td>1,000</td>
                      <td>100/hour</td>
                    </tr>
                    <tr className="border-b border-gray-200">
                      <td className="py-2 font-semibold">Pro</td>
                      <td>5,000</td>
                      <td>500/hour</td>
                    </tr>
                    <tr>
                      <td className="py-2 font-semibold">Business</td>
                      <td>20,000</td>
                      <td>1,000/hour</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
}
