const axios = require('axios');
const jwt = require('jsonwebtoken');

class PaymentGateway {
    constructor() {
        this.baseURL = 'https://api.payment-gateway.com'; // Replace with actual API URL
        this.pgKey = process.env.PG_KEY;
        this.apiKey = process.env.API_KEY;
        this.schoolId = process.env.SCHOOL_ID;
    }

    // Generate JWT token for payment API
    generateJWTToken(payload) {
        return jwt.sign(payload, this.apiKey, { expiresIn: '1h' });
    }

    // Create collect request
    async createCollectRequest(paymentData) {
        try {
            const { student_info, order_amount, gateway_name, custom_order_id } = paymentData;

            // Prepare the payload for the payment API
            const payload = {
                school_id: this.schoolId,
                pg_key: this.pgKey,
                student_name: student_info.name,
                student_id: student_info.id,
                student_email: student_info.email,
                order_amount: order_amount,
                gateway_name: gateway_name,
                custom_order_id: custom_order_id,
                return_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment-success`,
                webhook_url: `${process.env.BACKEND_URL || 'http://localhost:5000'}/webhook`
            };

            // Generate JWT token
            const token = this.generateJWTToken(payload);

            // Make API call to create collect request
            const response = await axios.post(`${this.baseURL}/create-collect-request`, {
                ...payload,
                token: token
            }, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                timeout: 30000
            });

            return {
                success: true,
                data: response.data,
                payment_url: response.data.payment_url || response.data.redirect_url
            };

        } catch (error) {
            console.error('Payment gateway error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.message || error.message || 'Payment gateway error'
            };
        }
    }

    // Verify payment status
    async verifyPayment(transactionId) {
        try {
            const response = await axios.get(`${this.baseURL}/verify-payment/${transactionId}`, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`
                }
            });

            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('Payment verification error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.message || error.message || 'Payment verification failed'
            };
        }
    }
}

module.exports = new PaymentGateway();
