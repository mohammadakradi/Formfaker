// Content Script - Runs on web pages
(function() {
  'use strict';

  console.log('Form Faker content script starting...');

  // Check if classes are available
  if (typeof FakeDataGenerator === 'undefined' || typeof FieldTypeDetector === 'undefined') {
    console.error('Form Faker: Data generator classes not loaded!');
    return;
  }

  // Import data generator functionality
  const generator = new FakeDataGenerator();
  const detector = new FieldTypeDetector();
  
  console.log('Form Faker: Data generator initialized successfully');

  // Extract all forms and their fields (including standalone fields)
  function extractForms() {
    console.log('Form Faker: Extracting forms and fields...');
    const formData = [];
    
    // First, get fields inside actual <form> elements
    const forms = document.querySelectorAll('form');
    console.log(`Form Faker: Found ${forms.length} <form> element(s)`);

    forms.forEach((form, formIndex) => {
      const fields = extractFieldsFromContainer(form);

      if (fields.length > 0) {
        formData.push({
          index: formIndex,
          id: form.id || `form_${formIndex}`,
          action: form.action || '',
          method: form.method || '',
          fieldCount: fields.length,
          fields: fields,
          isActualForm: true
        });
      }
    });

    // Now, find all standalone fields (not inside any <form>)
    const allInputs = document.querySelectorAll('input:not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="hidden"])');
    const allSelects = document.querySelectorAll('select');
    const allTextareas = document.querySelectorAll('textarea');
    const allContentEditables = document.querySelectorAll('[contenteditable="true"]');
    
    const standaloneFields = [];
    const allFieldElements = [...allInputs, ...allSelects, ...allTextareas, ...allContentEditables];
    
    allFieldElements.forEach(field => {
      // Check if this field is NOT inside a <form> element
      if (!field.closest('form')) {
        // Skip if field is not visible or disabled
        if (field.offsetParent === null || field.disabled) return;
        
        const fieldInfo = createFieldInfo(field, standaloneFields.length);
        standaloneFields.push(fieldInfo);
      }
    });

    // If we found standalone fields, add them as a virtual "form"
    if (standaloneFields.length > 0) {
      console.log(`Form Faker: Found ${standaloneFields.length} standalone field(s) (not in <form>)`);
      formData.push({
        index: forms.length,
        id: 'standalone_fields',
        action: '',
        method: '',
        fieldCount: standaloneFields.length,
        fields: standaloneFields,
        isActualForm: false,
        note: 'Standalone input fields (not in a form element)'
      });
    }

    const totalFields = formData.reduce((sum, form) => sum + form.fieldCount, 0);
    console.log(`Form Faker: Extracted ${formData.length} form/field group(s) with ${totalFields} total fields`);
    return formData;
  }

  // Extract fields from a container (form or document)
  function extractFieldsFromContainer(container) {
    const fields = [];
    
    // Get all input, select, textarea, and contenteditable elements
    const inputs = container.querySelectorAll('input:not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="hidden"])');
    const selects = container.querySelectorAll('select');
    const textareas = container.querySelectorAll('textarea');
    const contentEditables = container.querySelectorAll('[contenteditable="true"]');

    const allFields = [...inputs, ...selects, ...textareas, ...contentEditables];

    allFields.forEach((field, fieldIndex) => {
      // Skip if field is not visible or disabled
      if (field.offsetParent === null || field.disabled) return;

      const fieldInfo = createFieldInfo(field, fieldIndex);
      fields.push(fieldInfo);
    });

    return fields;
  }

  // Create field info object
  function createFieldInfo(field, index) {
    const fieldType = detector.detectFieldType(field);
    const constraints = detector.extractConstraints(field);
    
    // Handle contenteditable divs
    const isContentEditable = field.getAttribute('contenteditable') === 'true';
    const tagName = isContentEditable ? 'CONTENTEDITABLE' : field.tagName;

    const fieldInfo = {
      index: index,
      name: field.name || field.id || field.getAttribute('aria-label') || `field_${index}`,
      id: field.id,
      type: field.type || tagName.toLowerCase(),
      detectedType: fieldType,
      tagName: tagName,
      required: field.required || field.getAttribute('aria-required') === 'true',
      placeholder: field.placeholder || field.getAttribute('data-placeholder') || '',
      constraints: constraints,
      label: getFieldLabel(field),
      element: field // Keep reference to the actual element for custom handling
    };

    // For select elements, include options
    if (field.tagName === 'SELECT') {
      fieldInfo.options = Array.from(field.options).map(opt => ({
        value: opt.value,
        text: opt.text
      }));
    }

    // For radio/checkbox, include checked state
    if (field.type === 'radio' || field.type === 'checkbox') {
      fieldInfo.checked = field.checked;
    }

    // Detect custom UI components
    fieldInfo.customComponent = detectCustomComponent(field);

    return fieldInfo;
  }

  // Detect custom UI components (date pickers, dropdowns, etc.)
  function detectCustomComponent(field) {
    const classes = field.className || '';
    const parentClasses = field.parentElement?.className || '';
    const grandParentClasses = field.parentElement?.parentElement?.className || '';
    const allClasses = `${classes} ${parentClasses} ${grandParentClasses}`.toLowerCase();
    
    // Get field attributes for date detection
    const placeholder = (field.placeholder || '').toLowerCase();
    const value = (field.value || '').toLowerCase();
    const name = (field.name || '').toLowerCase();
    const id = (field.id || '').toLowerCase();
    const ariaLabel = (field.getAttribute('aria-label') || '').toLowerCase();
    const allText = `${placeholder} ${value} ${name} ${id} ${ariaLabel}`;
    
    // Date format patterns in placeholder or value
    const dateFormatPatterns = [
      /\d{1,2}\/\d{1,2}\/\d{2,4}/, // MM/DD/YYYY or DD/MM/YYYY
      /\d{1,2}-\d{1,2}-\d{2,4}/,     // MM-DD-YYYY or DD-MM-YYYY
      /\d{1,2}\.\d{1,2}\.\d{2,4}/, // DD.MM.YYYY
      /\d{4}-\d{1,2}-\d{1,2}/,       // YYYY-MM-DD
      /mm\/dd\/yyyy/i,
      /dd\/mm\/yyyy/i,
      /dd-mm-yyyy/i,
      /mm-dd-yyyy/i,
      /yyyy-mm-dd/i,
      /dd\.mm\.yyyy/i
    ];
    
    // Check for date keywords in field attributes
    const dateKeywords = /date|birth|dob|fecha|datum|calendar|cal/i;
    
    // Check if field has date-like indicators
    const hasDateFormat = dateFormatPatterns.some(pattern => pattern.test(placeholder) || pattern.test(value));
    const hasDateKeyword = dateKeywords.test(allText);
    const hasDateClass = allClasses.includes('date');
    const hasCalendarIcon = field.parentElement?.querySelector('.calendar, .fa-calendar, [class*="calendar"], [class*="date-icon"]') !== null;
    const hasDateButton = field.parentElement?.querySelector('button[aria-label*="date" i], button[aria-label*="calendar" i]') !== null;
    
    // Check for common date picker libraries or date indicators
    if (allClasses.includes('datepicker') || 
        allClasses.includes('date-picker') ||
        allClasses.includes('flatpickr') ||
        allClasses.includes('air-datepicker') ||
        allClasses.includes('daterangepicker') ||
        allClasses.includes('react-datepicker') ||
        allClasses.includes('mui-datepicker') ||
        field.getAttribute('data-provide') === 'datepicker' ||
        (field.type === 'text' && (hasDateFormat || (hasDateKeyword && (hasDateClass || hasCalendarIcon || hasDateButton))))) {
      return { type: 'datepicker', library: detectDatepickerLibrary(field) };
    }

    // Check for custom checkbox/switch components
    if (field.type === 'checkbox' || field.getAttribute('role') === 'checkbox' || field.getAttribute('role') === 'switch') {
      const isCustomCheckbox = allClasses.includes('switch') ||
                               allClasses.includes('toggle') ||
                               allClasses.includes('custom-checkbox') ||
                               allClasses.includes('custom-control-input') ||
                               allClasses.includes('mui-checkbox') ||
                               allClasses.includes('ant-checkbox') ||
                               allClasses.includes('react-switch') ||
                               field.parentElement?.querySelector('.switch, .toggle, .checkbox-custom') !== null;
      
      if (isCustomCheckbox) {
        return { type: 'customCheckbox', library: detectCheckboxLibrary(field) };
      }
    }
    
    // Check for custom select/dropdown components
    // Get field attributes for dropdown detection
    const dropdownKeywords = /select|dropdown|combo|choice|option|picker|selector/i;
    const hasDropdownKeyword = dropdownKeywords.test(allText);
    const hasDropdownClass = allClasses.includes('select') || allClasses.includes('dropdown') || allClasses.includes('combo');
    const hasDropdownIcon = field.parentElement?.querySelector('.dropdown-icon, .arrow, .caret, [class*="chevron"], [class*="arrow-down"]') !== null;
    const hasDropdownButton = field.parentElement?.querySelector('button[aria-haspopup], button[role="combobox"]') !== null;
    const hasRole = field.getAttribute('role') === 'combobox' || field.getAttribute('aria-haspopup') === 'listbox';
    const isReadOnly = field.readOnly || field.getAttribute('readonly') !== null;
    
    // Check if this looks like a hidden select with custom UI
    const hasHiddenSelect = field.parentElement?.querySelector('select[style*="display: none"], select[style*="display:none"], select.hidden') !== null;
    
    if (allClasses.includes('select2') ||
        allClasses.includes('chosen') ||
        allClasses.includes('selectize') ||
        allClasses.includes('react-select') ||
        allClasses.includes('mui-select') ||
        allClasses.includes('ant-select') ||
        allClasses.includes('custom-select') ||
        allClasses.includes('dropdown') ||
        allClasses.includes('combobox') ||
        hasRole ||
        hasHiddenSelect ||
        (field.type === 'text' && isReadOnly && (hasDropdownKeyword || hasDropdownIcon || hasDropdownButton || hasDropdownClass))) {
      return { type: 'customSelect', library: detectSelectLibrary(field) };
    }

    // Check for autocomplete
    if (field.hasAttribute('autocomplete') && field.getAttribute('autocomplete') !== 'off' ||
        allClasses.includes('autocomplete') ||
        allClasses.includes('typeahead') ||
        allClasses.includes('autosuggest')) {
      return { type: 'autocomplete' };
    }

    // Check for WYSIWYG editors
    if (allClasses.includes('editor') ||
        allClasses.includes('wysiwyg') ||
        allClasses.includes('tinymce') ||
        allClasses.includes('ckeditor') ||
        allClasses.includes('quill')) {
      return { type: 'wysiwyg' };
    }

    return null;
  }

  function detectDatepickerLibrary(field) {
    const classes = field.className || '';
    if (classes.includes('flatpickr')) return 'flatpickr';
    if (classes.includes('air-datepicker')) return 'air-datepicker';
    if (classes.includes('daterangepicker')) return 'daterangepicker';
    if (classes.includes('react-datepicker')) return 'react-datepicker';
    if (classes.includes('mui')) return 'mui';
    return 'bootstrap-datepicker';
  }

  function detectSelectLibrary(field) {
    const classes = (field.className || '').toLowerCase();
    const parentClasses = (field.parentElement?.className || '').toLowerCase();
    const allClasses = `${classes} ${parentClasses}`;
    
    if (allClasses.includes('select2')) return 'select2';
    if (allClasses.includes('chosen')) return 'chosen';
    if (allClasses.includes('selectize')) return 'selectize';
    if (allClasses.includes('react-select')) return 'react-select';
    if (allClasses.includes('mui-select') || allClasses.includes('muiselect')) return 'mui';
    if (allClasses.includes('ant-select')) return 'ant-design';
    if (allClasses.includes('vue-select')) return 'vue-select';
    if (allClasses.includes('ng-select')) return 'ng-select';
    if (field.getAttribute('role') === 'combobox') return 'combobox';
    
    // Check for hidden select in parent
    const hiddenSelect = field.parentElement?.querySelector('select[style*="display: none"], select[style*="display:none"], select.hidden');
    if (hiddenSelect) {
      const selectClasses = (hiddenSelect.className || '').toLowerCase();
      if (selectClasses.includes('select2')) return 'select2';
      if (selectClasses.includes('chosen')) return 'chosen';
      if (selectClasses.includes('selectize')) return 'selectize';
      return 'hidden-select';
    }
    
    return 'custom';
  }

  function detectCheckboxLibrary(field) {
    const classes = (field.className || '').toLowerCase();
    const parentClasses = (field.parentElement?.className || '').toLowerCase();
    const allClasses = `${classes} ${parentClasses}`;
    
    if (allClasses.includes('switch') || allClasses.includes('toggle')) return 'switch';
    if (allClasses.includes('mui-checkbox') || allClasses.includes('muicheckbox')) return 'mui';
    if (allClasses.includes('ant-checkbox')) return 'ant-design';
    if (allClasses.includes('react-switch')) return 'react-switch';
    if (allClasses.includes('custom-control-input')) return 'bootstrap';
    if (field.getAttribute('role') === 'switch') return 'aria-switch';
    
    return 'custom';
  }

  // Fill date picker components
  function fillDatePicker(field, library) {
    try {
      // Detect expected date format from placeholder or existing value
      const placeholder = field.placeholder || field.getAttribute('data-placeholder') || '';
      const pattern = field.getAttribute('pattern') || '';
      let dateValue = generator.generateDate();
      let formattedDate = dateValue; // Default YYYY-MM-DD
      
      // Detect and format based on common patterns
      if (placeholder.includes('/') || pattern.includes('/')) {
        // MM/DD/YYYY or DD/MM/YYYY format
        const parts = dateValue.split('-');
        if (placeholder.toLowerCase().startsWith('mm') || /^(0?[1-9]|1[0-2])/.test(placeholder)) {
          formattedDate = `${parts[1]}/${parts[2]}/${parts[0]}`; // MM/DD/YYYY
        } else {
          formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`; // DD/MM/YYYY
        }
      } else if (placeholder.includes('.')) {
        // DD.MM.YYYY format
        const parts = dateValue.split('-');
        formattedDate = `${parts[2]}.${parts[1]}.${parts[0]}`;
      } else if (placeholder.includes('-')) {
        // Could be YYYY-MM-DD or DD-MM-YYYY
        if (placeholder.startsWith('DD') || placeholder.startsWith('dd')) {
          const parts = dateValue.split('-');
          formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
        // else keep YYYY-MM-DD
      }
      
      // Strategy 1: Try library-specific APIs first
      let filled = false;
      
      if (library === 'flatpickr' && field._flatpickr) {
        field._flatpickr.setDate(dateValue);
        filled = true;
      } else if (library === 'daterangepicker' && window.jQuery) {
        try {
          const picker = window.jQuery(field).data('daterangepicker');
          if (picker) {
            picker.setStartDate(dateValue);
            picker.setEndDate(dateValue);
            filled = true;
          }
        } catch (e) { /* ignore */ }
      } else if (library === 'air-datepicker' && field.airdatepicker) {
        field.airdatepicker.selectDate(new Date(dateValue));
        filled = true;
      } else if (field.hasAttribute('data-date')) {
        field.setAttribute('data-date', formattedDate);
      }
      
      // Strategy 2: Set value directly with React-compatible method
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
      if (nativeInputValueSetter) {
        nativeInputValueSetter.call(field, formattedDate);
      } else {
        field.value = formattedDate;
      }
      
      // Strategy 3: Trigger comprehensive events
      ['focus', 'click', 'input', 'change', 'blur', 'keyup', 'keydown'].forEach(eventType => {
        try {
          field.dispatchEvent(new Event(eventType, { bubbles: true, cancelable: true }));
        } catch (e) { /* ignore */ }
      });
      
      // Strategy 4: Try clicking date picker trigger buttons
      setTimeout(() => {
        const triggers = [
          field.nextElementSibling,
          field.parentElement?.querySelector('.input-group-addon'),
          field.parentElement?.querySelector('[data-toggle="datepicker"]'),
          field.parentElement?.querySelector('.calendar-icon'),
          field.parentElement?.querySelector('button')
        ];
        
        triggers.forEach(trigger => {
          if (trigger && !filled) {
            try {
              trigger.click();
              // Try to select today's date
              setTimeout(() => {
                const today = document.querySelector('.datepicker .today, .flatpickr-day.today, [aria-label*="today"]');
                if (today) today.click();
              }, 50);
            } catch (e) { /* ignore */ }
          }
        });
      }, 100);
      
      console.log(`Form Faker: Filled date picker (${library}) with: ${formattedDate}`);
    } catch (err) {
      console.warn('Form Faker: Error filling date picker:', err);
    }
  }

  // Fill custom select/dropdown components
  function fillCustomSelect(field, library) {
    try {
      let filled = false;
      
      // Strategy 1: Look for hidden SELECT element in parent
      const hiddenSelect = field.parentElement?.querySelector('select[style*="display: none"], select[style*="display:none"], select.hidden, select[type="hidden"]');
      if (hiddenSelect && hiddenSelect.options.length > 1) {
        const randomIndex = Math.floor(Math.random() * (hiddenSelect.options.length - 1)) + 1;
        const selectedValue = hiddenSelect.options[randomIndex].value;
        const selectedText = hiddenSelect.options[randomIndex].text;
        
        // Set the value on hidden select
        hiddenSelect.selectedIndex = randomIndex;
        
        // Update the visible input field
        if (field.tagName === 'INPUT') {
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (nativeInputValueSetter) {
            nativeInputValueSetter.call(field, selectedText);
          } else {
            field.value = selectedText;
          }
        }
        
        // Try library-specific APIs
        if (library === 'select2' && window.jQuery) {
          try {
            const $field = window.jQuery(hiddenSelect);
            $field.val(selectedValue).trigger('change.select2');
            $field.trigger('select2:select');
            filled = true;
          } catch (e) { /* ignore */ }
        } else if (library === 'chosen' && window.jQuery) {
          try {
            window.jQuery(hiddenSelect).val(selectedValue).trigger('chosen:updated').trigger('change');
            filled = true;
          } catch (e) { /* ignore */ }
        } else if (library === 'selectize' && hiddenSelect.selectize) {
          hiddenSelect.selectize.setValue(selectedValue);
          filled = true;
        }
        
        // Generic events on both elements
        hiddenSelect.dispatchEvent(new Event('change', { bubbles: true }));
        hiddenSelect.dispatchEvent(new Event('input', { bubbles: true }));
        field.dispatchEvent(new Event('change', { bubbles: true }));
        field.dispatchEvent(new Event('input', { bubbles: true }));
        field.dispatchEvent(new Event('blur', { bubbles: true }));
        
        console.log(`Form Faker: Filled custom select (${library}) - ${selectedText}`);
        return;
      }
      
      // Strategy 2: Handle direct SELECT elements
      if (field.tagName === 'SELECT' && field.options.length > 1) {
        const randomIndex = Math.floor(Math.random() * (field.options.length - 1)) + 1;
        const selectedValue = field.options[randomIndex].value;
        
        field.selectedIndex = randomIndex;
        
        // Try library-specific APIs
        if (library === 'select2' && window.jQuery) {
          try {
            const $field = window.jQuery(field);
            $field.val(selectedValue).trigger('change.select2');
            $field.trigger('select2:select');
            filled = true;
          } catch (e) { /* ignore */ }
        } else if (library === 'chosen' && window.jQuery) {
          try {
            window.jQuery(field).val(selectedValue).trigger('chosen:updated').trigger('change');
            filled = true;
          } catch (e) { /* ignore */ }
        } else if (library === 'selectize' && field.selectize) {
          field.selectize.setValue(selectedValue);
          filled = true;
        }
        
        field.dispatchEvent(new Event('change', { bubbles: true }));
        field.dispatchEvent(new Event('input', { bubbles: true }));
        
        console.log(`Form Faker: Filled custom select (${library}) - Option ${randomIndex}`);
        return;
      }
      
      // Strategy 3: Click-based approach for custom dropdowns
      if (!filled) {
        const container = field.parentElement || field;
        const triggers = [
          field, // Try clicking the field itself
          container.querySelector('.select2-selection'),
          container.querySelector('.chosen-single'),
          container.querySelector('[role=\"combobox\"]'),
          container.querySelector('.dropdown-toggle'),
          container.querySelector('[role=\"button\"]'),
          container.querySelector('[aria-haspopup]'),
          container.querySelector('.dropdown-icon'),
          container.querySelector('.arrow'),
          container.querySelector('.caret'),
          container.querySelector('button'),
          field.nextElementSibling,
          field.previousElementSibling
        ].filter(Boolean);
        
        let attemptedClick = false;
        for (const trigger of triggers) {
          if (!attemptedClick) {
            try {
              // Open dropdown by clicking trigger
              trigger.click();
              attemptedClick = true;
              
              // Wait and select option
              setTimeout(() => {
                const selectors = [
                  '.select2-results__option:not(.select2-results__option--disabled):not(.loading-results)',
                  '.select2-results li:not([aria-disabled])',
                  '.chosen-results li:not(.no-results):not(.disabled)',
                  '[role=\"option\"]:not([aria-disabled=\"true\"]):not([aria-selected=\"true\"])',
                  '.dropdown-item:not(.disabled):not(.active)',
                  '.option:not(.disabled):not(.selected)',
                  '.MuiMenuItem-root:not(.Mui-disabled)',
                  '.ant-select-item-option:not(.ant-select-item-option-disabled)',
                  'li[data-value]:not(.disabled)',
                  '.item:not(.disabled)'
                ];
                
                let optionClicked = false;
                for (const selector of selectors) {
                  if (!optionClicked) {
                    const options = Array.from(document.querySelectorAll(selector)).filter(opt => {
                      return opt.offsetParent !== null && !opt.classList.contains('hidden');
                    });
                    
                    if (options.length > 0) {
                      const randomOption = options[Math.floor(Math.random() * Math.min(options.length, 5))];
                      if (randomOption) {
                        randomOption.click();
                        console.log(`Form Faker: Filled custom dropdown (${library}) via click`);
                        optionClicked = true;
                        filled = true;
                        
                        // Update the input field value if it's a text input
                        if (field.tagName === 'INPUT') {
                          setTimeout(() => {
                            const selectedText = randomOption.textContent || randomOption.innerText;
                            if (selectedText && field.value !== selectedText.trim()) {
                              field.value = selectedText.trim();
                              field.dispatchEvent(new Event('change', { bubbles: true }));
                            }
                          }, 50);
                        }
                        break;
                      }
                    }
                  }
                }
                
                // Close dropdown if still open
                setTimeout(() => {
                  const backdrop = document.querySelector('.select2-container--open, .chosen-drop-active, .dropdown-backdrop, [role=\"presentation\"]');
                  if (backdrop) backdrop.click();
                  else document.body.click();
                }, 150);
              }, 300);
              
              break; // Only try first available trigger
            } catch (e) { 
              console.warn('Form Faker: Error clicking dropdown trigger:', e);
            }
          }
        }
      }
    } catch (err) {
      console.warn('Form Faker: Error filling custom select:', err);
    }
  }

  // Fill checkbox and switch components
  function fillCheckbox(field, library) {
    try {
      // Randomly decide to check or uncheck (70% chance to check)
      const shouldCheck = Math.random() > 0.3;
      const wasChecked = field.checked;
      
      // Set the checked state
      field.checked = shouldCheck;
      
      // Try to find and click the visual element (label or custom component)
      const container = field.closest('label') || field.parentElement;
      const visualElements = [
        container?.querySelector('.switch-slider'),
        container?.querySelector('.toggle-slider'),
        container?.querySelector('.custom-control-label'),
        container?.querySelector('.MuiCheckbox-root'),
        container?.querySelector('.ant-checkbox-inner'),
        container?.querySelector('[role="checkbox"]'),
        container?.querySelector('[role="switch"]'),
        field.nextElementSibling
      ].filter(Boolean);
      
      // Click the visual element if found (better for custom components)
      if (visualElements.length > 0 && wasChecked === field.checked) {
        try {
          visualElements[0].click();
        } catch (e) { /* ignore */ }
      }
      
      // Trigger events for framework compatibility
      ['click', 'change', 'input'].forEach(eventType => {
        try {
          field.dispatchEvent(new Event(eventType, { bubbles: true, cancelable: true }));
        } catch (e) { /* ignore */ }
      });
      
      // For React components, trigger with native setter
      const nativeCheckboxSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'checked')?.set;
      if (nativeCheckboxSetter && field.checked !== shouldCheck) {
        nativeCheckboxSetter.call(field, shouldCheck);
        field.dispatchEvent(new Event('change', { bubbles: true }));
      }
      
      console.log(`Form Faker: ${shouldCheck ? 'Checked' : 'Unchecked'} checkbox (${library})`);
    } catch (err) {
      console.warn('Form Faker: Error filling checkbox:', err);
    }
  }

  // Fill autocomplete fields
  function fillAutocomplete(field) {
    try {
      const value = detector.generateDataForField(field, generator);
      
      // Set value using React's method
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      nativeInputValueSetter.call(field, value);
      
      // Trigger events
      field.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
      field.dispatchEvent(new Event('blur', { bubbles: true }));
      
      // Try to dismiss any autocomplete dropdown
      field.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 27, which: 27, key: 'Escape' }));
      
      console.log('Form Faker: Filled autocomplete field');
    } catch (err) {
      console.warn('Form Faker: Error filling autocomplete:', err);
    }
  }

  // Fill WYSIWYG editors
  function fillWYSIWYG(field) {
    try {
      const value = generator.generateText(100);
      
      // Try to find the contenteditable div
      const editableDiv = field.parentElement?.querySelector('[contenteditable="true"]') ||
                          field.nextElementSibling?.querySelector('[contenteditable="true"]');
      
      if (editableDiv) {
        editableDiv.innerHTML = `<p>${value}</p>`;
        editableDiv.dispatchEvent(new Event('input', { bubbles: true }));
        editableDiv.dispatchEvent(new Event('change', { bubbles: true }));
      }
      
      // Try TinyMCE API
      if (window.tinymce && field.id && window.tinymce.get(field.id)) {
        window.tinymce.get(field.id).setContent(value);
      }
      
      // Try CKEditor API
      if (window.CKEDITOR && field.id && window.CKEDITOR.instances[field.id]) {
        window.CKEDITOR.instances[field.id].setData(value);
      }
      
      // Try Quill API
      const quillContainer = field.parentElement?.querySelector('.ql-editor');
      if (quillContainer) {
        quillContainer.innerHTML = `<p>${value}</p>`;
      }
      
      console.log('Form Faker: Filled WYSIWYG editor');
    } catch (err) {
      console.warn('Form Faker: Error filling WYSIWYG:', err);
    }
  }

  // Get label text associated with a field
  function getFieldLabel(field) {
    // Try to find label by 'for' attribute
    if (field.id) {
      const label = document.querySelector(`label[for="${field.id}"]`);
      if (label) return label.textContent.trim();
    }

    // Try to find parent label
    const parentLabel = field.closest('label');
    if (parentLabel) {
      return parentLabel.textContent.replace(field.value, '').trim();
    }

    // Try previous sibling label
    let prev = field.previousElementSibling;
    if (prev && prev.tagName === 'LABEL') {
      return prev.textContent.trim();
    }

    return '';
  }

  // Fill form with fake data (works with forms and standalone fields)
  function fillForm(formIndex = 0) {
    const formData = extractForms();
    
    if (formIndex >= formData.length) {
      return { success: false, message: 'Form not found' };
    }

    const formInfo = formData[formIndex];
    let filledCount = 0;
    
    // Get the container (either a form element or the whole document for standalone fields)
    let container;
    if (formInfo.isActualForm) {
      const forms = document.querySelectorAll('form');
      container = forms[formInfo.index];
    } else {
      // For standalone fields, we'll fill all fields not in forms
      container = document;
    }

    // Get all fillable fields
    const inputs = container.querySelectorAll('input:not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="hidden"])');
    const selects = container.querySelectorAll('select');
    const textareas = container.querySelectorAll('textarea');
    const contentEditables = container.querySelectorAll('[contenteditable="true"]');

    // Filter out fields that are inside forms if we're filling standalone fields
    const allFields = [...inputs, ...selects, ...textareas, ...contentEditables];
    const fieldsToFill = formInfo.isActualForm ? allFields : allFields.filter(f => !f.closest('form'));

    // Fill inputs
    fieldsToFill.forEach(field => {
      if (field.offsetParent === null || field.disabled) return;

      try {
        // Check for custom components first
        const customComponent = detectCustomComponent(field);
        
        if (customComponent) {
          // Handle custom components
          if (customComponent.type === 'datepicker') {
            fillDatePicker(field, customComponent.library);
            filledCount++;
            return;
          } else if (customComponent.type === 'customSelect') {
            fillCustomSelect(field, customComponent.library);
            filledCount++;
            return;
          } else if (customComponent.type === 'autocomplete') {
            fillAutocomplete(field);
            filledCount++;
            return;
          } else if (customComponent.type === 'wysiwyg') {
            fillWYSIWYG(field);
            filledCount++;
            return;
          }
        }

        // Handle standard HTML elements
        if (field.type === 'checkbox') {
          const checkboxComponent = detectCustomComponent(field);
          if (checkboxComponent && checkboxComponent.type === 'customCheckbox') {
            fillCheckbox(field, checkboxComponent.library);
          } else {
            // Standard checkbox - randomly check/uncheck (70% chance to check)
            const shouldCheck = Math.random() > 0.3;
            field.checked = shouldCheck;
            
            // Trigger events
            ['click', 'change', 'input'].forEach(eventType => {
              field.dispatchEvent(new Event(eventType, { bubbles: true, cancelable: true }));
            });
            
            console.log(`Form Faker: ${shouldCheck ? 'Checked' : 'Unchecked'} checkbox`);
          }
          filledCount++;
        } else if (field.type === 'radio') {
          // For radio groups, select one randomly
          const radioGroup = document.querySelectorAll(`input[name="${field.name}"][type="radio"]`);
          if (radioGroup.length > 0 && radioGroup[0] === field) {
            const randomRadio = radioGroup[Math.floor(Math.random() * radioGroup.length)];
            randomRadio.checked = true;
            
            // Trigger events for framework compatibility
            ['click', 'change', 'input'].forEach(eventType => {
              randomRadio.dispatchEvent(new Event(eventType, { bubbles: true, cancelable: true }));
            });
            
            console.log(`Form Faker: Selected radio button - ${randomRadio.value || randomRadio.id}`);
            filledCount++;
          }
        } else if (field.tagName === 'SELECT') {
          if (field.options.length > 1) {
            field.selectedIndex = Math.floor(Math.random() * (field.options.length - 1)) + 1;
            field.dispatchEvent(new Event('change', { bubbles: true }));
            filledCount++;
          }
        } else if (field.type === 'password') {
          // Handle password fields
          const minLength = field.minLength || 12;
          const maxLength = field.maxLength || 20;
          const length = Math.min(Math.max(minLength, 12), maxLength);
          const value = generator.generatePassword(length);
          
          // Use React-compatible setter
          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (nativeInputValueSetter) {
            nativeInputValueSetter.call(field, value);
          } else {
            field.value = value;
          }
          
          // Trigger events
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.dispatchEvent(new Event('change', { bubbles: true }));
          field.dispatchEvent(new Event('blur', { bubbles: true }));
          
          console.log(`Form Faker: Filled password field (${length} characters)`);
          filledCount++;
        } else if (field.tagName === 'TEXTAREA') {
          const value = detector.generateDataForField(field, generator);
          field.value = value;
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.dispatchEvent(new Event('change', { bubbles: true }));
          filledCount++;
        } else if (field.tagName === 'CONTENTEDITABLE' || field.getAttribute('contenteditable') === 'true') {
          // Handle contenteditable divs
          const value = detector.generateDataForField(field, generator);
          field.textContent = value;
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.dispatchEvent(new Event('change', { bubbles: true }));
          field.dispatchEvent(new Event('blur', { bubbles: true }));
          filledCount++;
        } else {
          // Regular input fields
          const value = detector.generateDataForField(field, generator);
          field.value = value;
          
          // Trigger events to ensure validation
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.dispatchEvent(new Event('change', { bubbles: true }));
          field.dispatchEvent(new Event('blur', { bubbles: true }));
          filledCount++;
        }
      } catch (err) {
        console.warn('Form Faker: Error filling field:', err);
      }
    });

    return { 
      success: true, 
      message: `Filled ${filledCount} fields`,
      filledCount: filledCount 
    };
  }

  // Generate bulk data samples
  function generateBulkData(count = 1000) {
    const formData = extractForms();
    if (formData.length === 0) {
      return { success: false, message: 'No forms found' };
    }

    // Use the first form's schema
    const schema = formData[0].fields;
    const samples = [];

    for (let i = 0; i < count; i++) {
      const sample = {};
      schema.forEach(field => {
        // Use the detectedType directly instead of trying to detect again
        // For password fields, check both detectedType and actual type
        let fieldType = field.detectedType || 'text';
        if (field.type === 'password' && fieldType !== 'password') {
          fieldType = 'password';
        }
        const constraints = field.constraints || {};
        
        // Generate data based on the field type
        let value;
        switch (fieldType) {
          case 'email':
            value = generator.generateEmail();
            break;
          case 'phone':
            value = generator.generatePhone();
            break;
          case 'firstName':
            value = generator.generateFirstName();
            break;
          case 'lastName':
            value = generator.generateLastName();
            break;
          case 'fullName':
            value = generator.generateFullName();
            break;
          case 'username':
            value = generator.generateUsername();
            break;
          case 'password':
            value = generator.generatePassword(constraints.minLength || 12);
            break;
          case 'date':
            value = generator.generateDate(constraints.min, constraints.max);
            break;
          case 'time':
            value = generator.generateTime();
            break;
          case 'datetime':
            value = generator.generateDateTime();
            break;
          case 'url':
            value = generator.generateUrl();
            break;
          case 'address':
            value = generator.generateAddress();
            break;
          case 'city':
            value = generator.generateCity();
            break;
          case 'state':
            value = generator.generateState();
            break;
          case 'zip':
            value = generator.generateZipCode();
            break;
          case 'country':
            value = generator.generateCountry();
            break;
          case 'company':
            value = generator.generateCompany();
            break;
          case 'age':
            value = generator.generateAge();
            break;
          case 'number':
            value = generator.generateNumber(
              constraints.min ? parseInt(constraints.min) : 1,
              constraints.max ? parseInt(constraints.max) : 100
            );
            break;
          case 'color':
            value = generator.generateColor();
            break;
          case 'title':
            value = generator.generateTitle();
            break;
          case 'jobTitle':
            value = generator.generateJobTitle();
            break;
          case 'department':
            value = generator.generateDepartment();
            break;
          case 'description':
            value = generator.generateDescription();
            break;
          case 'ssn':
            value = generator.generateSSN();
            break;
          case 'creditCard':
            value = generator.generateCreditCard();
            break;
          case 'select':
            // Use options if available
            if (field.options && field.options.length > 1) {
              const randomOption = field.options[Math.floor(Math.random() * field.options.length)];
              value = randomOption.value || randomOption.text;
            } else {
              value = generator.generateText(20);
            }
            break;
          case 'checkbox':
            value = Math.random() > 0.3; // 70% true
            break;
          case 'radio':
            value = field.options && field.options.length > 0
              ? field.options[Math.floor(Math.random() * field.options.length)].value
              : 'option1';
            break;
          default:
            // Text field
            const maxLength = constraints.maxLength || 50;
            value = generator.generateText(Math.min(maxLength, 50));
        }
        
        sample[field.name] = value;
      });
      samples.push(sample);
    }

    return {
      success: true,
      data: samples,
      schema: schema.map(f => ({
        name: f.name,
        type: f.detectedType,
        constraints: f.constraints
      }))
    };
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('Form Faker: Received message:', request.action);
    
    try {
      if (request.action === 'extractForms') {
        const forms = extractForms();
        sendResponse({ success: true, forms: forms });
      } else if (request.action === 'fillForm') {
        const result = fillForm(request.formIndex || 0);
        sendResponse(result);
      } else if (request.action === 'generateBulkData') {
        const result = generateBulkData(request.count || 1000);
        sendResponse(result);
      }
    } catch (error) {
      console.error('Form Faker error:', error);
      sendResponse({ success: false, message: error.message });
    }
    
    return true; // Keep message channel open for async response
  });

  // Log that content script is loaded
  console.log('Form Faker content script loaded and ready');
})();
