const { io } = require('socket.io-client');

const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTc5Y2MzMTdlMDM5YzFmY2EyMGZkNjEiLCJpYXQiOjE3ODczMzEwODAsImV4cCI6MTc4NzQxNzQ4MH0.WRn04EKsffRmYq4zyKuhtZ7onCbD6Wc4fzKUGsBm7E8';

console.log('Starting socket client...');

const socket = io('http://localhost:4000', {
    auth: {
        token: TOKEN
    }
});

socket.on('connect', () => {

    console.log('✅ Socket connected');
    console.log('Socket ID:', socket.id);

    // -------------------------------
    // SEND INSIDE LOCATION
    // -------------------------------

    console.log('📍 Sending INSIDE location...');

    socket.emit('send-location', {
        latitude: 28.5706,
        longitude: 77.3219
    });


    // -------------------------------
    // SEND OUTSIDE LOCATION
    // -------------------------------

    setTimeout(() => {

        console.log('📍 Sending OUTSIDE location...');

        socket.emit('send-location', {
            latitude: 28.5800,
            longitude: 77.3300
        });

    }, 5000);

});


// ==========================================
// GEOFENCE ENTER
// ==========================================

socket.on('geofence-enter', (data) => {

    console.log('🚨 GEOFENCE ENTER');

    console.log(
        JSON.stringify(data, null, 2)
    );

});


// ==========================================
// GEOFENCE EXIT
// ==========================================

socket.on('geofence-exit', (data) => {

    console.log('🚪 GEOFENCE EXIT');

    console.log(
        JSON.stringify(data, null, 2)
    );

});


// ==========================================
// LOCATION UPDATED
// ==========================================

socket.on('location-updated', (data) => {

    console.log('📍 Location updated:');

    console.log(data);

});


// ==========================================
// LOCATION ERROR
// ==========================================

socket.on('location-error', (data) => {

    console.log('❌ Location error:');

    console.log(data);

});


// ==========================================
// CONNECT ERROR
// ==========================================

socket.on('connect_error', (error) => {

    console.log(
        '❌ Socket connection error:',
        error.message
    );

});


// ==========================================
// DISCONNECT
// ==========================================

socket.on('disconnect', () => {

    console.log('❌ Socket disconnected');

});