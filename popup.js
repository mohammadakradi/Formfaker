// Popup JavaScript
document.addEventListener('DOMContentLoaded', async () => {
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  const noForms = document.getElementById('noForms');
  const formInfo = document.getElementById('formInfo');
  const formCount = document.getElementById('formCount');
  const fieldCount = document.getElementById('fieldCount');
  const fieldList = document.getElementById('fieldList');
  const fillFormBtn = document.getElementById('fillFormBtn');
  const exportJsonBtn = document.getElementById('exportJsonBtn');
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  const rowCountInput = document.getElementById('rowCount');

  let currentForms = [];

  // Show error message
  function showError(message) {
    error.querySelector('.error-message').textContent = message;
    loading.classList.add('hidden');
    error.classList.remove('hidden');
    noForms.classList.add('hidden');
    formInfo.classList.add('hidden');
  }

  // Show no forms message
  function showNoForms() {
    loading.classList.add('hidden');
    error.classList.add('hidden');
    noForms.classList.remove('hidden');
    formInfo.classList.add('hidden');
  }

  // Show form information
  function showFormInfo(forms) {
    currentForms = forms;
    
    const totalFields = forms.reduce((sum, form) => sum + form.fieldCount, 0);
    
    // Count actual forms vs standalone fields
    const actualForms = forms.filter(f => f.isActualForm !== false).length;
    const hasStandalone = forms.some(f => f.isActualForm === false);
    
    formCount.textContent = actualForms;
    fieldCount.textContent = totalFields;

    // Display fields from all forms/field groups
    fieldList.innerHTML = '';
    
    forms.forEach((form, formIdx) => {
      // Add form header if there are multiple forms or standalone fields
      if (forms.length > 1 || hasStandalone) {
        const formHeader = document.createElement('div');
        formHeader.style.cssText = 'font-weight: bold; margin: 10px 0 5px 0; padding: 5px; background: #e9ecef; border-radius: 4px; font-size: 12px;';
        
        if (form.isActualForm === false) {
          formHeader.textContent = `📌 Standalone Fields (${form.fieldCount})`;
          formHeader.title = 'Input fields found outside of <form> elements';
        } else {
          formHeader.textContent = `📋 Form ${formIdx + 1} (${form.fieldCount} fields)`;
          if (form.id) formHeader.textContent += ` - #${form.id}`;
        }
        
        fieldList.appendChild(formHeader);
      }
      
      // Display fields
      form.fields.forEach(field => {
        const fieldDiv = document.createElement('div');
        fieldDiv.className = 'field-item';
        
        const fieldName = document.createElement('div');
        fieldName.className = 'field-name';
        fieldName.textContent = field.label || field.name || field.id || 'Unnamed Field';
        
        const fieldType = document.createElement('span');
        fieldType.className = 'field-type';
        fieldType.textContent = field.detectedType || field.type;
        
        const constraintsDiv = document.createElement('div');
        constraintsDiv.className = 'field-constraints';
        const constraints = [];
        if (field.required) constraints.push('Required');
        if (field.constraints.minLength) constraints.push(`Min: ${field.constraints.minLength}`);
        if (field.constraints.maxLength) constraints.push(`Max: ${field.constraints.maxLength}`);
        if (field.constraints.min) constraints.push(`Min: ${field.constraints.min}`);
        if (field.constraints.max) constraints.push(`Max: ${field.constraints.max}`);
        constraintsDiv.textContent = constraints.join(' • ') || 'No constraints';
        
        fieldDiv.appendChild(fieldName);
        fieldDiv.appendChild(fieldType);
        fieldDiv.appendChild(constraintsDiv);
        fieldList.appendChild(fieldDiv);
      });
    });

    loading.classList.add('hidden');
    error.classList.add('hidden');
    noForms.classList.add('hidden');
    formInfo.classList.remove('hidden');
  }

  // Get active tab and extract forms
  async function analyzeForms() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab || !tab.id) {
        showError('Unable to access the current tab');
        return;
      }

      // Check if we can access this page
      if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://'))) {
        showError('Cannot access Chrome internal pages');
        return;
      }

      // Always inject content scripts for reliability
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['dataGenerator.js', 'content.js']
        });
        console.log('Content scripts injected successfully');
      } catch (e) {
        console.log('Content script injection error:', e.message);
        // If injection fails, the content script might already be there
      }

      // Wait a moment for content script to load
      await new Promise(resolve => setTimeout(resolve, 200));

      // Send message to content script
      chrome.tabs.sendMessage(tab.id, { action: 'extractForms' }, (response) => {
        if (chrome.runtime.lastError) {
          console.error('Message error:', chrome.runtime.lastError);
          showError('Unable to analyze this page. Please refresh the page and try again.');
          return;
        }

        if (response && response.success) {
          console.log('Forms detected:', response.forms.length);
          if (response.forms.length === 0) {
            showNoForms();
          } else {
            showFormInfo(response.forms);
          }
        } else {
          showError('Failed to extract forms');
        }
      });
    } catch (err) {
      console.error('Analysis error:', err);
      showError('Error: ' + err.message);
    }
  }

  // Fill form with fake data
  fillFormBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      fillFormBtn.disabled = true;
      fillFormBtn.innerHTML = '<span class="btn-icon">⏳</span> Filling...';

      chrome.tabs.sendMessage(tab.id, { action: 'fillForm', formIndex: 0 }, (response) => {
        fillFormBtn.disabled = false;
        fillFormBtn.innerHTML = '<span class="btn-icon">✨</span> Fill Form with Fake Data';

        if (chrome.runtime.lastError) {
          alert('Error: ' + chrome.runtime.lastError.message);
          return;
        }

        if (response && response.success) {
          fillFormBtn.innerHTML = '<span class="btn-icon">✅</span> Filled Successfully!';
          setTimeout(() => {
            fillFormBtn.innerHTML = '<span class="btn-icon">✨</span> Fill Form with Fake Data';
          }, 2000);
        } else {
          alert('Failed to fill form: ' + (response?.message || 'Unknown error'));
        }
      });
    } catch (err) {
      fillFormBtn.disabled = false;
      fillFormBtn.innerHTML = '<span class="btn-icon">✨</span> Fill Form with Fake Data';
      alert('Error: ' + err.message);
    }
  });

  // Export as JSON
  exportJsonBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const count = parseInt(rowCountInput.value) || 1000;

      exportJsonBtn.disabled = true;
      exportJsonBtn.innerHTML = '<span class="btn-icon">⏳</span> Generating...';

      chrome.tabs.sendMessage(tab.id, { action: 'generateBulkData', count: count }, (response) => {
        exportJsonBtn.disabled = false;
        exportJsonBtn.innerHTML = '<span class="btn-icon">📄</span> Export as JSON';

        if (chrome.runtime.lastError) {
          alert('Error: ' + chrome.runtime.lastError.message);
          return;
        }

        if (response && response.success) {
          downloadJSON(response.data, `fake-data-${count}-rows.json`);
          
          exportJsonBtn.innerHTML = '<span class="btn-icon">✅</span> Downloaded!';
          setTimeout(() => {
            exportJsonBtn.innerHTML = '<span class="btn-icon">📄</span> Export as JSON';
          }, 2000);
        } else {
          alert('Failed to generate data: ' + (response?.message || 'Unknown error'));
        }
      });
    } catch (err) {
      exportJsonBtn.disabled = false;
      exportJsonBtn.innerHTML = '<span class="btn-icon">📄</span> Export as JSON';
      alert('Error: ' + err.message);
    }
  });

  // Export as CSV
  exportCsvBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const count = parseInt(rowCountInput.value) || 1000;

      exportCsvBtn.disabled = true;
      exportCsvBtn.innerHTML = '<span class="btn-icon">⏳</span> Generating...';

      chrome.tabs.sendMessage(tab.id, { action: 'generateBulkData', count: count }, (response) => {
        exportCsvBtn.disabled = false;
        exportCsvBtn.innerHTML = '<span class="btn-icon">📊</span> Export as CSV';

        if (chrome.runtime.lastError) {
          alert('Error: ' + chrome.runtime.lastError.message);
          return;
        }

        if (response && response.success) {
          downloadCSV(response.data, `fake-data-${count}-rows.csv`);
          
          exportCsvBtn.innerHTML = '<span class="btn-icon">✅</span> Downloaded!';
          setTimeout(() => {
            exportCsvBtn.innerHTML = '<span class="btn-icon">📊</span> Export as CSV';
          }, 2000);
        } else {
          alert('Failed to generate data: ' + (response?.message || 'Unknown error'));
        }
      });
    } catch (err) {
      exportCsvBtn.disabled = false;
      exportCsvBtn.innerHTML = '<span class="btn-icon">📊</span> Export as CSV';
      alert('Error: ' + err.message);
    }
  });

  // Download JSON file
  function downloadJSON(data, filename) {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Download CSV file
  function downloadCSV(data, filename) {
    if (data.length === 0) {
      alert('No data to export');
      return;
    }

    // Get headers from first object
    const headers = Object.keys(data[0]);
    
    // Create CSV content
    let csv = headers.join(',') + '\n';
    
    data.forEach(row => {
      const values = headers.map(header => {
        const value = row[header] || '';
        // Escape quotes and wrap in quotes if contains comma or quote
        if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
          return '"' + value.replace(/"/g, '""') + '"';
        }
        return value;
      });
      csv += values.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Start analyzing forms
  analyzeForms();
});
