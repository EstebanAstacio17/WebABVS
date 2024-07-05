document.getElementById('service-form').addEventListener('submit', function(event) {
    event.preventDefault();

    // Verifica si el checkbox "No soy robot" está marcado
    if (!document.getElementById('not-a-robot').checked) {
        alert('Por favor, confirma que no eres un robot.');
        return;
    }
    
    // Recoge los datos del formulario
    const service = document.getElementById('services').value;
    const email = document.getElementById('email').value;

    // Parámetros para enviar a EmailJS
    const templateParams = {
        service: service,
        email: email
    };

    // Reemplaza 'YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID' y 'YOUR_USER_ID' con tus valores de EmailJS
    emailjs.send('service_e39d9iu', 'template_pvgtzrr', templateParams)
        .then(function(response) {
            console.log('SUCCESS!', response.status, response.text);
            alert('¡Gracias! Pronto nos pondremos en contacto contigo.');

            // Limpia los campos del formulario
            document.getElementById('services').value = '';
            document.getElementById('email').value = '';
            document.getElementById('not-a-robot').checked = false;
        }, function(error) {
            console.error('FAILED...', error);
            alert('Ocurrió un error al enviar tu solicitud. Por favor, inténtalo de nuevo más tarde.');
        });
});
