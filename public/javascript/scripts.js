document.getElementById('service-form').addEventListener('submit', function(event) {
    event.preventDefault();

    // Verifica si el checkbox "No soy robot" está marcado
    if (!document.getElementById('not-a-robot').checked) {
        alert('Por favor, confirma que no eres un robot.');
        return;
    }
    
    // Recoge los datos del formulario
    const service = document.getElementById('services').value;
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;


    // Parámetros para enviar a EmailJS
    const templateParams = {
        service: service,
        name: name,
        phone: phone,
        email: email
    };

    // Reemplaza 'YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID' y 'YOUR_USER_ID' con tus valores de EmailJS
    emailjs.send('service_rmgj8df', 'template_dtvylv8', templateParams)
        .then(function(response) {
            console.log('SUCCESS!', response.status, response.text);
            alert('¡Gracias! Pronto nos pondremos en contacto contigo.');

            // Limpia los campos del formulario
            document.getElementById('services').value = '';
            document.getElementById('name').value = '';
            document.getElementById('phone').value = '';
            document.getElementById('email').value = '';
            document.getElementById('not-a-robot').checked = false;
        }, function(error) {
            console.error('FAILED...', error);
            alert('Ocurrió un error al enviar tu solicitud. Por favor, inténtalo de nuevo más tarde.');
        });
});
