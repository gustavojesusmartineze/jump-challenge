import "reflect-metadata";
import express, { Request, Response } from "express";
import cors from "cors";
import { Conversion } from "./entities/Conversion";
import { AppDataSource } from "./data-source";
import axios from 'axios';
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

AppDataSource.initialize()
  .then(() => { console.log("Data Source initialized")
    const conversionRepo = AppDataSource.getRepository(Conversion);

    app.post('/api/convert', async (req, res) => {
      const { amount, targetCurrency } = req.body;

      try {
        const response = await axios.get(`https://v6.exchangerate-api.com/v6/${process.env.API_KEY}/latest/USD`);
        
        const rate = response.data.conversion_rates[targetCurrency];

        if (!rate) {
          return res.status(400).json({ error: "invalid currency "});
        }
        
        const convertedAmount = amount * rate;

        // Save to DB:
        const record = conversionRepo.create({
          amountUsd: amount,
          targetCurrency,
          rate: rate,
          result: convertedAmount
        });

        await conversionRepo.save(record);

        res.json(record);
      } catch (error) {
        console.log(error);
        res.status(500).json({ error: "API Failure "});
      }
    });

    // history
    app.get('/api/history', async (req, res) => {
      const history = await conversionRepo.find({ order: { createdAt: "DESC" } });
      res.json(history);
    });
  })
  .catch((err) => console.log("Error during Data source initialization", err));

app.listen(3001, () => console.log("Currency server on 3001"));