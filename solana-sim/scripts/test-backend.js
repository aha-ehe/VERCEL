const BASE_URL = 'http://localhost:3000/api';

async function runTest() {
  console.log('Starting Backend Test...');

  // 1. Create Wallet
  console.log('\n--- 1. Create Wallet ---');
  const createRes = await fetch(`${BASE_URL}/wallet/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'testuser' }),
  });
  const createData = await createRes.json();
  console.log('Create Response:', createData);

  if (!createData.success) {
    console.error('Failed to create wallet');
    process.exit(1);
  }

  const { wallet } = createData;
  const address = wallet.publicKey;
  const secretKey = wallet.secretKey; // Stringified array

  // 2. Get Wallet Info
  console.log(`\n--- 2. Get Wallet Info for ${address} ---`);
  // Wait a bit for airdrop if any
  await new Promise(r => setTimeout(r, 2000));

  const infoRes = await fetch(`${BASE_URL}/wallet/${address}`);
  const infoData = await infoRes.json();
  console.log('Info Response:', infoData);

  // 3. Mint SimToken
  console.log('\n--- 3. Mint SimToken ---');
  const mintRes = await fetch(`${BASE_URL}/token/mint`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ toAddress: address, amount: 50 }),
  });
  const mintData = await mintRes.json();
  console.log('Mint Response:', mintData);

  // Wait for confirmation
  console.log('Waiting for mint confirmation...');
  await new Promise(r => setTimeout(r, 5000));

  // 4. Verify Balance
  console.log('\n--- 4. Verify Token Balance ---');
  const infoRes2 = await fetch(`${BASE_URL}/wallet/${address}`);
  const infoData2 = await infoRes2.json();
  console.log('Info Response (After Mint):', infoData2);

  // Note: Token balance fetch isn't implemented in wallet info yet (TODO in service), so it might be 0.
  // But we can check if the mint transaction signature exists.

  // 5. Transfer SOL (Self-transfer test or simulate)
  // We need a recipient. Let's create another wallet.
  console.log('\n--- 5. Create Recipient Wallet ---');
  const createRes2 = await fetch(`${BASE_URL}/wallet/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'recipient' }),
  });
  const wallet2 = (await createRes2.json()).wallet;

  console.log('\n--- 6. Transfer SOL ---');
  // Send 0.1 SOL from wallet 1 to wallet 2
  const transferRes = await fetch(`${BASE_URL}/transaction/transfer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fromSecretKey: secretKey,
      toAddress: wallet2.publicKey,
      amount: 0.1,
      type: 'SOL'
    }),
  });
  const transferData = await transferRes.json();
  console.log('Transfer Response:', transferData);

  console.log('\nBackend Test Completed.');
}

runTest().catch(console.error);
