import Layout from '../components/Layout';
import Link from 'next/link';
import { useState } from 'react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('curl');

  const codeExamples = {
    curl: `curl -X POST https://api.screencapture.app/api/v1/screenshot \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://example.com", "format": "png"}' \\
  --output screenshot.png`,
    javascript: `const response = await fetch('https://api.screencapture.app/api/v1/screenshot', {
  method: 'POST',
  headers: {
    'X-API-Key': 'YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    url: 'https://example.com',
    format: 'png'
  })
});

const screenshot = await response.blob();`,
    python: `import requests

response = requests.post(
    'https://api.screencapture.app/api/v1/screenshot',
    headers={'X-API-Key': 'YOUR_API_KEY'},
    json={'url': 'https://example.com', 'format': 'png'}
)

with open('screenshot.png', 'wb') as f:
    f.write(response.content)`,
    php: `$ch = curl_init('https://api.screencapture.app/api/v1/screenshot');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'X-API-Key: YOUR_API_KEY',
    'Content-Type: application/json'
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
    'url' => 'https://example.com',
    'format' => 'png'
]));

$screenshot = curl_exec($ch);
file_put_contents('screenshot.png', $screenshot);`
  };

  const features = [
    {
      title: 'Fast & Reliable',
      description: 'Screenshots captured in under 2 seconds with 99.9% uptime',
      icon: '⚡'
    },
    {
      title: 'Multiple Formats',
      description: 'Support for PNG, JPG, PDF, and WebP formats',
      icon: '🖼️'
    },
    {
      title: 'Device Emulation',
      description: 'Capture screenshots from desktop, tablet, and mobile viewports',
      icon: '📱'
    },
    {
      title: 'Full-Page Capture',
      description: 'Capture entire scrollable pages, not just the viewport',
      icon: '📄'
    },
    {
      title: 'Custom Dimensions',
      description: 'Specify exact width and height for your screenshots',
      icon: '📏'
    },
    {
      title: 'Always Up-to-Date',
      description: 'No browser version management - we handle it for you',
      icon: '🔄'
    }
  ];

  return (
    <Layout title="ScreenCapture API - Screenshot Any Webpage">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary-50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 animate-fade-in">
              Screenshot Any Webpage with a{' '}
              <span className="text-gradient">Simple API Call</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Fast, reliable, and developer-friendly screenshot API. No servers to maintain.
              Start capturing in minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register" className="btn-primary text-lg px-8 py-4">
                Start Free
              </Link>
              <Link href="/docs" className="btn-outline text-lg px-8 py-4">
                View Documentation
              </Link>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              100 free screenshots per month. No credit card required.
            </p>
          </div>
        </div>
      </section>

      {/* Code Example Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Get Started in Seconds
            </h2>
            <p className="text-gray-600">
              Simple, powerful API that works with your favorite language
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            {/* Language tabs */}
            <div className="flex space-x-2 mb-4 overflow-x-auto">
              {Object.keys(codeExamples).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveTab(lang)}
                  className={`px-4 py-2 rounded-t-lg font-medium transition-colors ${
                    activeTab === lang
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Code block */}
            <div className="code-block">
              <pre className="text-sm overflow-x-auto">
                <code>{codeExamples[activeTab]}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything You Need
            </h2>
            <p className="text-gray-600">
              Powerful features to capture perfect screenshots every time
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join developers already using ScreenCapture API
          </p>
          <Link href="/register" className="inline-block px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors shadow-lg">
            Start Free Today
          </Link>
        </div>
      </section>
    </Layout>
  );
}
