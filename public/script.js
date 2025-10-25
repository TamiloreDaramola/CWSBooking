
const servicesContainer = document.getElementById('services-container');
const addServiceForm = document.getElementById('add-service-form');
const bookingForm = document.getElementById('booking-form');
const serviceSelect = document.getElementById('serviceId');
const bookingMessage = document.getElementById('booking-message');
const addServiceFormSection = document.getElementById('add-service-form-section'); // Get the entire admin section

const API_URL = 'http://localhost:3001/api/services';
const BOOKING_URL = 'http://localhost:3001/api/bookings';

async function fetchServices() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('Failed to fetch services');
        }
        const services = await response.json();
        servicesContainer.innerHTML = '';
        serviceSelect.innerHTML = '<option value="" disabled selected>Select a Service</option>';

        services.forEach(service => {
            
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${service.name}</span>
                <span>${service.durationMinutes} min</span>
                <span>₦${service.price}</span>
                <button class="delete-btn" data-id="${service.id}">Delete</button>
            `;
            servicesContainer.appendChild(li);

        
            const option = document.createElement('option');
            option.value = service.id;
            option.textContent = `${service.name} ($${service.price})`;
            serviceSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error fetching services:', error);
        servicesContainer.innerHTML = '<li>Error loading services. Please check the server.</li>';
        serviceSelect.innerHTML = '<option value="" disabled selected>Error loading services</option>';
    }
}


addServiceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(addServiceForm);
    const newService = Object.fromEntries(formData.entries());

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newService),
        });

        if (!response.ok) {
            throw new Error('Failed to add new service');
        }

        fetchServices();
        addServiceForm.reset();
    } catch (error) {
        console.error('Error adding service:', error);
        alert('Failed to add service. Please check the server and your input.');
    }
});

// In public/script.js

// Update the booking form event listener
bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Add the customer's email to the form for Paystack
    // (You will need to add an email input to your index.html)
    const formData = new FormData(bookingForm);
    const bookingData = Object.fromEntries(formData.entries());
    
    try {
        const response = await fetch(`${BOOKING_URL}/pay`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookingData),
        });

        if (!response.ok) {
            throw new Error('Payment initialization failed');
        }

        const { authorization_url } = await response.json();
        
        // Redirect the user to Paystack's payment page
        window.location.href = authorization_url;

    } catch (error) {
        console.error('Error with payment:', error);
        bookingMessage.textContent = 'Failed to start payment. Please try again.';
    }
});

servicesContainer.addEventListener('click', async (e) => {
    if (e.target.classList.contains('delete-btn')) {
        const serviceId = e.target.dataset.id;
        try {
            const response = await fetch(`${API_URL}/${serviceId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete service');
            }

            fetchServices(); 
        } catch (error) {
            console.error('Error deleting service:', error);
            alert('Failed to delete service. Please check the server.');
        }
    }
});


if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    addServiceFormSection.style.display = 'none';
}

document.addEventListener('DOMContentLoaded', fetchServices);