import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'db.json');

interface User {
  address: string;
  username?: string;
  createdAt: string;
}

interface TransactionRecord {
  id: string;
  from: string;
  to: string;
  amount: number;
  type: 'SOL' | 'TOKEN';
  signature: string;
  timestamp: string;
}

interface DatabaseSchema {
  users: User[];
  transactions: TransactionRecord[];
  mintAuthority?: string; // Secret key for the token mint authority
  tokenMintAddress?: string; // The address of our SimToken
}

class SimpleDB {
  private data: DatabaseSchema;

  constructor() {
    this.data = { users: [], transactions: [] };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
      } else {
        this.save();
      }
    } catch (error) {
      console.error("Failed to load DB:", error);
      // Initialize with empty if failed
      this.data = { users: [], transactions: [] };
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error("Failed to save DB:", error);
    }
  }

  // User Methods
  getUser(address: string): User | undefined {
    return this.data.users.find(u => u.address === address);
  }

  createUser(address: string, username?: string): User {
    const existing = this.getUser(address);
    if (existing) return existing;

    const newUser: User = {
      address,
      username,
      createdAt: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  // Transaction Methods
  addTransaction(tx: TransactionRecord) {
    this.data.transactions.push(tx);
    this.save();
  }

  getTransactions(address: string): TransactionRecord[] {
    return this.data.transactions.filter(tx => tx.from === address || tx.to === address);
  }

  // System Config Methods
  setMintAuthority(secretKey: string) {
    this.data.mintAuthority = secretKey;
    this.save();
  }

  getMintAuthority(): string | undefined {
    return this.data.mintAuthority;
  }

  setTokenMintAddress(address: string) {
    this.data.tokenMintAddress = address;
    this.save();
  }

  getTokenMintAddress(): string | undefined {
    return this.data.tokenMintAddress;
  }
}

export const db = new SimpleDB();
