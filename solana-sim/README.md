# SolanaSim - Solana Ecosystem Simulation

This is a Next.js project designed to simulate a Solana ecosystem. It includes a backend API for wallet management, token minting, and transactions on the Solana Devnet.

## Getting Started

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Run the development server:**
    ```bash
    npm run dev
    ```

3.  **Test the Backend:**
    Run the provided test script:
    ```bash
    node scripts/test-backend.js
    ```

## Backend API

The backend provides the following endpoints:

-   `POST /api/wallet/create`: Create a new wallet and request an airdrop (Devnet).
-   `GET /api/wallet/[address]`: Get wallet info (balance, username).
-   `POST /api/token/mint`: Mint "SimTokens" to a wallet (Simulated Faucet).
-   `POST /api/transaction/transfer`: Transfer SOL between wallets.

## Important Notes

-   **Database**: Currently uses a local `db.json` file for storing user data and transaction history.
    -   **Deployment Note**: On Vercel (Serverless), this file is **ephemeral** and will reset on new deployments or cold starts. For production persistence, migrate to a cloud database (PostgreSQL/MongoDB).
-   **Network**: The simulation runs on **Solana Devnet**.
    -   **Rate Limits**: The Devnet Faucet (Airdrop) is heavily rate-limited. Minting and Transfers may fail if the backend wallet lacks SOL for fees.
    -   **Safety**: Do not use real Mainnet SOL with the generated wallets. Use only Devnet SOL.

## Tech Stack

-   **Framework**: Next.js 15 (App Router)
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS
-   **Blockchain**: `@solana/web3.js`, `@solana/spl-token`

## License

MIT
