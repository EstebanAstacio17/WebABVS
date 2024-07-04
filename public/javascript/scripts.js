document.getElementById('service-form').addEventListener('submit', function(event) {
    event.preventDefault();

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
        }, function(error) {
            console.error('FAILED...', error);
            alert('Ocurrió un error al enviar tu solicitud. Por favor, inténtalo de nuevo más tarde.');
        });
});
