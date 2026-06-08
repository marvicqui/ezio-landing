document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('quote-form');
  const alertBox = document.getElementById('form-alert');
  const submitBtn = document.getElementById('submit-btn');

  // Input elements
  const fields = {
    fullname: document.getElementById('fullname'),
    company: document.getElementById('company'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    service: document.getElementById('service'),
    message: document.getElementById('message')
  };

  // Custom validation messages based on ValidityState
  function getCustomMessage(field, id) {
    const validity = field.validity;

    if (validity.valueMissing) {
      if (id === 'service') {
        return 'Por favor, selecciona un servicio del catálogo.';
      }
      return 'Este campo es obligatorio.';
    }

    if (validity.typeMismatch && id === 'email') {
      return 'Ingresa una dirección de correo válida (ejemplo@empresa.com).';
    }

    if (validity.patternMismatch && id === 'phone') {
      return 'El teléfono debe contener exactamente 10 dígitos numéricos.';
    }

    if (validity.tooShort && id === 'message') {
      return `El mensaje es demasiado corto (mínimo ${field.minLength} caracteres).`;
    }

    return field.validationMessage || 'Valor no válido.';
  }

  // Validate a single field
  function validateField(id) {
    const field = fields[id];
    const errorSpan = document.getElementById(`error-${id}`);
    
    if (!field) return true;

    if (!field.checkValidity()) {
      field.classList.add('invalid');
      errorSpan.textContent = getCustomMessage(field, id);
      return false;
    } else {
      field.classList.remove('invalid');
      errorSpan.textContent = '';
      return true;
    }
  }

  // Clear field errors during typing (non-intrusive validation)
  function clearFieldError(id) {
    const field = fields[id];
    const errorSpan = document.getElementById(`error-${id}`);
    if (field) {
      field.classList.remove('invalid');
      errorSpan.textContent = '';
    }
  }

  // Setup Event Listeners for fields
  Object.keys(fields).forEach((id) => {
    const field = fields[id];
    if (field) {
      // Validate once the user leaves the field (blur)
      field.addEventListener('blur', () => {
        validateField(id);
      });

      // Clear warning as soon as the user edits the field (input)
      field.addEventListener('input', () => {
        clearFieldError(id);
        // Hide global alert if user begins correcting entries
        alertBox.style.display = 'none';
        alertBox.className = 'alert-box';
      });
    }
  });

  // Submit Handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Validate all fields
    let isFormValid = true;
    let firstInvalidField = null;

    Object.keys(fields).forEach((id) => {
      const isValid = validateField(id);
      if (!isValid) {
        isFormValid = false;
        if (!firstInvalidField) {
          firstInvalidField = fields[id];
        }
      }
    });

    if (!isFormValid) {
      // Direct focus to the first invalid control
      if (firstInvalidField) {
        firstInvalidField.focus();
      }

      // Show error alert
      alertBox.textContent = 'Por favor, corrige los campos marcados en rojo antes de enviar.';
      alertBox.className = 'alert-box error';
      alertBox.setAttribute('aria-hidden', 'false');
      return;
    }

    // Zero-Touch Form Submission simulation
    submitBtn.disabled = true;
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = 'Enviando solicitud...';

    // Simulate network delay
    setTimeout(() => {
      // Show success notice
      alertBox.textContent = '¡Solicitud enviada con éxito! Nos comunicaremos a la brevedad.';
      alertBox.className = 'alert-box success';
      alertBox.setAttribute('aria-hidden', 'false');

      // Reset form controls
      form.reset();
      
      // Clear visual validation states
      Object.keys(fields).forEach((id) => {
        clearFieldError(id);
      });

      // Reset submit button state
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;

      // Hide success alert after a brief delay
      setTimeout(() => {
        alertBox.style.display = 'none';
        alertBox.className = 'alert-box';
      }, 5000);

    }, 1500);
  });
});
