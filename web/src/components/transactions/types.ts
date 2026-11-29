export type TransactionType = "credit" | "debit";

export type TransactionStatus = "Success" | "Pending" | "Failed";

export interface Transaction {
  id: string;
  description: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  date: string;
}
