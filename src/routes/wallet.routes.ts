import express from "express"
import {
    getWallet,
    addMoney,
    transferMoney,
    getTransactions,
    lookupRecipient
} from "../controllers/wallet.controllers"
import {authenticateUser} from "../middleware/auth.middleware"

const router = express.Router()

router.get("/get-wallet", authenticateUser, getWallet)

router.get("/recipient", authenticateUser, lookupRecipient)

router.post("/add-money", authenticateUser, addMoney)

router.post("/transfer-money", authenticateUser, transferMoney)

router.get("/transactions", authenticateUser, getTransactions)

export default router