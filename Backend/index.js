import express from "express"
import cors from "cors"
import { randomUUID } from "crypto"
import dotenv from "dotenv"

import { StandardCheckoutClient, Env, StandardCheckoutPayRequest } from 'pg-sdk-node';

dotenv.config();

const app = express();
app.use(express.json())
app.use(cors())

const clientId = process.env.CLIENT_ID;
const clientSecret = process.env.CLIENT_SECRET;
const clientVersion = process.env.CLIENT_VERSION;
const env = Env.SANDBOX;

const client = StandardCheckoutClient.getInstance(clientId, clientSecret, clientVersion, env);

app.post('/create-order', async (req, res) => {
    console.log("NOW CREATING ORDER")
    try {
        const { amount } = req.body
        if (!amount) return res.status(500).send("Amount is required")
        let merchantOrderId = randomUUID()
        console.log("merchantOrderId: ", merchantOrderId)

        let redirectUrl = `http://localhost:5000/check-status?merchantOrderId=${merchantOrderId}`

        const request = StandardCheckoutPayRequest.builder().merchantOrderId(merchantOrderId).amount(amount).redirectUrl(redirectUrl).build();

        const response = await client.pay(request)

        console.log("response  after client pay: ", response)
        return res.json({
            checkoutPageUrl: response.redirectUrl
        })

    } catch (error) {
        console.log("Error CREATING ORDER: ", error)
    }

})


app.get('/check-status', async (req, res) => {
    try {
        const { merchantOrderId } = req.query
        if (!merchantOrderId) {
            return res.status(400).send("MerchantOrderId is required");
        }

        const response = await client.getOrderStatus(merchantOrderId)
        console.log("response check status: ", response)
        const status = response?.state

        if (status === 'COMPLETED') {
            return res.send(`
        <html>
            <head>
                <title>Payment Status</title>
            </head>
            <body>
                <h2>Payment ${response.state}</h2>
                <button onclick="window.location.href='http://localhost:5173'">
                    Go to Localhost
                </button>
            </body>
        </html>
    `);
        } else {
            return res.send(`
        <html>
            <head>
                <title>Payment Status</title>
            </head>
            <body>
                <h2>Payment ${response.state || 'failed/pending'}</h2>
                <button onclick="window.location.href='http://localhost:5173'">
                    Go to Localhost
                </button>
            </body>
        </html>
    `);
        }


    } catch (error) {
        console.log("Error checking status: ", error)
    }
})
app.listen(5000, () => {
    console.log(`Server running on port 5000`)
})