# Form Faker - Chrome Extension

**Automatic Form Sampling & Fake Data Generation**

## 🎯 Overview

Form Faker is a Chrome extension designed for developers, QA engineers, and data testers who need quick test data and fast form-filling during development. With one click, you can:

1. **Extract** all fields from any HTML form on the current page
2. **Infer** field types & constraints (email, name, phone, date, select, checkbox, etc.)
3. **Fill** the form with realistic fake data instantly
4. **Generate** bulk fake samples (e.g., 1,000 rows) and export them as JSON or CSV

## ✨ Features

### Smart Field Detection
- Automatically detects field types from HTML attributes, names, IDs, and placeholders
- Supports 20+ field types: email, phone, names, addresses, dates, times, URLs, and more
- Recognizes field constraints (required, min/max length, patterns, etc.)

### Instant Form Filling
- Fill any web form with realistic fake data in one click
- Respects field constraints and validation rules
- Triggers proper events for JavaScript validation

### Bulk Data Generation
- Generate up to 10,000 rows of fake data based on detected form schema
- Export as JSON or CSV format
- Perfect for testing databases, APIs, and data pipelines

## 🚀 Installation

### Load Unpacked Extension (Development)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right corner)
3. Click "Load unpacked"
4. Select the `/Users/moh/Dev/extension` folder
5. The Form Faker extension should now appear in your extensions

### Using the Extension

1. Navigate to any webpage with a form
2. Click the Form Faker icon in your Chrome toolbar
3. The extension will automatically detect and analyze all forms on the page
4. Choose your action:
   - **Fill Form**: Instantly populate the form with fake data
   - **Export JSON**: Generate bulk samples and download as JSON
   - **Export CSV**: Generate bulk samples and download as CSV

## 📁 Project Structure

```
extension/
├── manifest.json           # Extension configuration
├── popup.html             # Extension popup UI
├── popup.css              # Popup styling
├── popup.js               # Popup logic and UI interactions
├── content.js             # Content script (runs on web pages)
├── dataGenerator.js       # Fake data generation engine
├── background.js          # Background service worker
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md              # This file
```

## 🛠️ Technical Details

### Supported Field Types

- **Text**: firstName, lastName, fullName, username, company
- **Contact**: email, phone, address, city, state, zipCode, country
- **Web**: url, password
- **Date/Time**: date, time, datetime
- **Numbers**: number, age
- **Other**: color, select dropdowns, checkboxes, radio buttons, textareas

### Field Type Detection

The extension uses multiple heuristics to detect field types:

1. HTML5 input types (`type="email"`, `type="tel"`, etc.)
2. `inputMode` attribute
3. Pattern matching on field names, IDs, and placeholders
4. Fallback to appropriate defaults

### Data Generation

Each field type has its own realistic data generator:

- **Emails**: john.doe123@example.com
- **Names**: Curated list of common first/last names
- **Phones**: Multiple format support (US format)
- **Addresses**: Realistic street addresses with cities and states
- **Dates**: Randomized within specified constraints
- **URLs**: Valid website URLs
- **And more...**

## 🎨 Creating Icons

The extension requires three icon sizes. You can create simple placeholder icons or design custom ones:

### Using ImageMagick (if installed):

```bash
cd /Users/moh/Dev/extension/icons

# Create a gradient icon with "FF" text
convert -size 128x128 gradient:'#667eea'-'#764ba2' \
  -gravity center -pointsize 60 -fill white -annotate +0+0 'FF' \
  icon128.png

convert icon128.png -resize 48x48 icon48.png
convert icon128.png -resize 16x16 icon16.png
```

### Or manually:
Create PNG files of sizes 16x16, 48x48, and 128x128 pixels with your design.

## 🧪 Testing

1. Visit any website with forms (e.g., registration pages, contact forms)
2. Open the Form Faker extension
3. Verify form detection and field analysis
4. Test form filling functionality
5. Test bulk data export (JSON and CSV)

### Good Test Sites:
- https://www.w3schools.com/html/html_forms.asp
- Local development forms
- Any registration or contact page

## 🔧 Development

### Making Changes

1. Edit the source files in `/Users/moh/Dev/extension`
2. Go to `chrome://extensions/`
3. Click the refresh icon on the Form Faker extension card
4. Test your changes

### Adding New Field Types

1. Add detection pattern to `FieldTypeDetector.patterns` in `dataGenerator.js`
2. Add generator method to `FakeDataGenerator` class
3. Add case to `generateDataForField` switch statement

## 📝 Permissions

The extension requires:

- **activeTab**: Access the current tab to analyze forms
- **scripting**: Inject content scripts to interact with page forms
- **storage**: (Optional) Store user preferences

## 🚨 Important Notes

- This extension is for **development and testing purposes only**
- Never use generated data for actual user accounts or production systems
- Some websites may have security measures that prevent automated form filling
- The extension respects `hidden`, `disabled`, and non-visible fields

## 📄 License

This project is provided as-is for development and educational purposes.

## 🤝 Contributing

Feel free to enhance the extension with:
- Additional field type detectors
- More realistic data generators
- UI improvements
- Export format options (XML, SQL, etc.)
- Localization support

## 📞 Support

For issues or questions, please check:
1. Extension console logs (`chrome://extensions/` → Details → Inspect views: background page)
2. Page console logs (F12 → Console)
3. Network tab for API-related issues

---

**Happy Testing!** 🎉
