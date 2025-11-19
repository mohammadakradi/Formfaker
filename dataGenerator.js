// Fake Data Generators
class FakeDataGenerator {
  constructor() {
    this.firstNames = [
      'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
      'William', 'Barbara', 'David', 'Elizabeth', 'Richard', 'Susan', 'Joseph', 'Jessica',
      'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
      'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
      'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle'
    ];

    this.lastNames = [
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
      'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
      'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White',
      'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young'
    ];

    this.domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'example.com', 'test.com', 'mail.com'];
    this.streets = ['Main St', 'Oak Ave', 'Maple Dr', 'Cedar Ln', 'Pine Rd', 'Elm St', 'Washington Blvd'];
    this.cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'Austin'];
    this.states = ['CA', 'TX', 'FL', 'NY', 'PA', 'IL', 'OH', 'GA', 'NC', 'MI'];
    this.companies = ['Tech Corp', 'Innovation Ltd', 'Global Systems', 'Digital Solutions', 'Enterprise Group'];
  }

  random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  generateEmail() {
    const firstName = this.randomItem(this.firstNames).toLowerCase();
    const lastName = this.randomItem(this.lastNames).toLowerCase();
    const domain = this.randomItem(this.domains);
    const num = this.random(1, 999);
    return `${firstName}.${lastName}${num}@${domain}`;
  }

  generateFirstName() {
    return this.randomItem(this.firstNames);
  }

  generateLastName() {
    return this.randomItem(this.lastNames);
  }

  generateFullName() {
    return `${this.generateFirstName()} ${this.generateLastName()}`;
  }

  generatePhone() {
    const formats = [
      `(${this.random(200, 999)}) ${this.random(200, 999)}-${this.random(1000, 9999)}`,
      `${this.random(200, 999)}-${this.random(200, 999)}-${this.random(1000, 9999)}`,
      `+1${this.random(2000000000, 9999999999)}`
    ];
    return this.randomItem(formats);
  }

  generateDate(min = '1950-01-01', max = '2010-12-31') {
    const minDate = new Date(min).getTime();
    const maxDate = new Date(max).getTime();
    const randomTime = minDate + Math.random() * (maxDate - minDate);
    return new Date(randomTime).toISOString().split('T')[0];
  }

  generateTime() {
    const hour = String(this.random(0, 23)).padStart(2, '0');
    const minute = String(this.random(0, 59)).padStart(2, '0');
    return `${hour}:${minute}`;
  }

  generateDateTime() {
    return `${this.generateDate()}T${this.generateTime()}`;
  }

  generateUrl() {
    const protocols = ['https'];
    const subdomains = ['www', 'blog', 'shop', 'app'];
    const names = ['example', 'test', 'demo', 'sample', 'site'];
    const tlds = ['com', 'org', 'net', 'io'];
    
    return `${this.randomItem(protocols)}://${this.randomItem(subdomains)}.${this.randomItem(names)}.${this.randomItem(tlds)}`;
  }

  generateAddress() {
    const num = this.random(100, 9999);
    const street = this.randomItem(this.streets);
    return `${num} ${street}`;
  }

  generateCity() {
    return this.randomItem(this.cities);
  }

  generateState() {
    return this.randomItem(this.states);
  }

  generateZipCode() {
    return String(this.random(10000, 99999));
  }

  generateCountry() {
    const countries = ['United States', 'Canada', 'United Kingdom', 'Australia', 'Germany'];
    return this.randomItem(countries);
  }

  generateCompany() {
    return this.randomItem(this.companies);
  }

  generateUsername() {
    const firstName = this.randomItem(this.firstNames).toLowerCase();
    const lastName = this.randomItem(this.lastNames).toLowerCase();
    const num = this.random(1, 9999);
    return `${firstName}_${lastName}${num}`;
  }

  generatePassword(length = 12) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  generateNumber(min = 1, max = 100) {
    return this.random(min, max);
  }

  generateText(length = 50) {
    const words = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
                   'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore'];
    let text = '';
    while (text.length < length) {
      text += this.randomItem(words) + ' ';
    }
    return text.trim().substring(0, length);
  }

  generateTitle() {
    const titles = ['Mr', 'Mrs', 'Ms', 'Dr', 'Prof'];
    return this.randomItem(titles);
  }

  generateJobTitle() {
    const titles = ['Software Engineer', 'Product Manager', 'Designer', 'Data Analyst', 
                    'Marketing Manager', 'Sales Representative', 'Consultant', 'Developer'];
    return this.randomItem(titles);
  }

  generateDepartment() {
    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations'];
    return this.randomItem(departments);
  }

  generateDescription() {
    return 'This is a test description generated for form testing purposes.';
  }

  generateComment() {
    const comments = [
      'This is a test comment.',
      'Testing form functionality.',
      'Sample feedback for testing.',
      'Great product! Just testing the form.',
      'This is placeholder text for testing.'
    ];
    return this.randomItem(comments);
  }

  generateSSN() {
    return `${this.random(100, 999)}-${this.random(10, 99)}-${this.random(1000, 9999)}`;
  }

  generateCreditCard() {
    // Generate test card (not real)
    return `4${this.random(100, 999)} ${this.random(1000, 9999)} ${this.random(1000, 9999)} ${this.random(1000, 9999)}`;
  }

  generateColor() {
    return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  }

  generateAge() {
    return this.random(18, 80);
  }
}

// Field Type Detector
class FieldTypeDetector {
  constructor() {
    this.patterns = {
      email: /email|e-?mail|correo|mail/i,
      phone: /phone|tel|mobile|cell|telefono|movil/i,
      firstName: /first.*name|fname|given.*name|forename|prenom/i,
      lastName: /last.*name|lname|surname|family.*name|apellido/i,
      fullName: /^name$|full.*name|your.*name|nombre.*completo/i,
      username: /username|user.*name|login|user|account/i,
      password: /password|passwd|pwd|pass|contrasena/i,
      date: /date|dob|birth|fecha|datum/i,
      time: /time|hour|hora/i,
      datetime: /datetime|timestamp/i,
      url: /url|website|site|web|link/i,
      address: /address|street|direccion|calle|addr/i,
      city: /city|town|ciudad/i,
      state: /state|province|provincia|region/i,
      zip: /zip|postal.*code|postcode|codigo.*postal|plz/i,
      country: /country|nation|pais/i,
      company: /company|organization|employer|empresa|org/i,
      age: /age|edad/i,
      number: /number|amount|quantity|count|numero|precio|price/i,
      color: /color|colour/i,
      title: /^title$|salutation|prefix/i,
      jobTitle: /job.*title|position|occupation|cargo|puesto/i,
      department: /department|dept|area|division/i,
      description: /description|desc|notes|comment|mensaje|message/i,
      ssn: /ssn|social.*security|tax.*id/i,
      creditCard: /credit.*card|card.*number|cc/i
    };
  }

  detectFieldType(field) {
    const name = (field.name || field.id || field.placeholder || '').toLowerCase();
    const label = (field.getAttribute('aria-label') || field.getAttribute('data-label') || '').toLowerCase();
    const placeholder = (field.placeholder || '').toLowerCase();
    const value = (field.value || '').toLowerCase();
    const combinedText = `${name} ${label} ${placeholder}`;
    const type = field.type || 'text';
    const inputMode = (field.inputMode || '').toLowerCase();

    // Check HTML5 input types first
    if (type === 'email') return 'email';
    if (type === 'tel') return 'phone';
    if (type === 'url') return 'url';
    if (type === 'date') return 'date';
    if (type === 'time') return 'time';
    if (type === 'datetime-local') return 'datetime';
    if (type === 'number') return 'number';
    if (type === 'color') return 'color';
    if (type === 'password') return 'password';
    
    // Check for date format patterns in placeholder or value
    const dateFormatPatterns = [
      /\d{1,2}\/\d{1,2}\/\d{2,4}/,
      /\d{1,2}-\d{1,2}-\d{2,4}/,
      /\d{1,2}\.\d{1,2}\.\d{2,4}/,
      /\d{4}-\d{1,2}-\d{1,2}/,
      /mm\/dd\/yyyy/i,
      /dd\/mm\/yyyy/i,
      /dd-mm-yyyy/i,
      /mm-dd-yyyy/i,
      /yyyy-mm-dd/i,
      /dd\.mm\.yyyy/i
    ];
    if (type === 'text' && dateFormatPatterns.some(pattern => pattern.test(placeholder) || pattern.test(value))) {
      return 'date';
    }

    // Check inputMode
    if (inputMode === 'email') return 'email';
    if (inputMode === 'tel') return 'phone';
    if (inputMode === 'url') return 'url';

    // Pattern matching on field name/id/placeholder/label
    for (const [fieldType, pattern] of Object.entries(this.patterns)) {
      if (pattern.test(combinedText)) {
        return fieldType;
      }
    }

    // Default types based on element
    if (field.tagName === 'TEXTAREA') return 'text';
    if (field.tagName === 'SELECT') return 'select';

    return 'text';
  }

  extractConstraints(field) {
    const constraints = {};

    if (field.required) constraints.required = true;
    if (field.minLength) constraints.minLength = field.minLength;
    if (field.maxLength) constraints.maxLength = field.maxLength;
    if (field.min) constraints.min = field.min;
    if (field.max) constraints.max = field.max;
    if (field.pattern) constraints.pattern = field.pattern;
    if (field.step) constraints.step = field.step;

    return constraints;
  }

  generateDataForField(field, generator) {
    const fieldType = this.detectFieldType(field);
    const constraints = this.extractConstraints(field);

    switch (fieldType) {
      case 'email':
        return generator.generateEmail();
      case 'phone':
        return generator.generatePhone();
      case 'firstName':
        return generator.generateFirstName();
      case 'lastName':
        return generator.generateLastName();
      case 'fullName':
        return generator.generateFullName();
      case 'username':
        return generator.generateUsername();
      case 'password':
        const length = constraints.minLength || 12;
        return generator.generatePassword(length);
      case 'date':
        return generator.generateDate(constraints.min, constraints.max);
      case 'time':
        return generator.generateTime();
      case 'datetime':
        return generator.generateDateTime();
      case 'url':
        return generator.generateUrl();
      case 'address':
        return generator.generateAddress();
      case 'city':
        return generator.generateCity();
      case 'state':
        return generator.generateState();
      case 'zip':
        return generator.generateZipCode();
      case 'country':
        return generator.generateCountry();
      case 'company':
        return generator.generateCompany();
      case 'age':
        return generator.generateAge();
      case 'number':
        return generator.generateNumber(
          constraints.min ? parseInt(constraints.min) : 1,
          constraints.max ? parseInt(constraints.max) : 100
        );
      case 'color':
        return generator.generateColor();
      case 'title':
        return generator.generateTitle();
      case 'jobTitle':
        return generator.generateJobTitle();
      case 'department':
        return generator.generateDepartment();
      case 'description':
        return generator.generateDescription();
      case 'ssn':
        return generator.generateSSN();
      case 'creditCard':
        return generator.generateCreditCard();
      case 'select':
        // Return first option value or empty string
        return field.options && field.options.length > 1 ? field.options[1].value : '';
      case 'text':
      default:
        const maxLen = constraints.maxLength || 50;
        // For short fields, use names or simple text
        if (maxLen < 20) {
          return generator.generateFirstName();
        }
        return generator.generateText(Math.min(maxLen, 50));
    }
  }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { FakeDataGenerator, FieldTypeDetector };
}
