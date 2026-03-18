import { mnemonicToPrivateKey } from '@ton/crypto';
import { TonClient, WalletContractV5R1, internal } from '@ton/ton';
import { toNano, SendMode } from '@ton/core';
import { ConsultationEscrow } from '../wrappers/ConsultationEscrow';
import { compile } from '@ton/blueprint';

async function main() {
    const mnemonicStr = process.env.TON_MNEMONIC;
    if (!mnemonicStr) {
        console.error('Set TON_MNEMONIC env var (space-separated 24 words)');
        process.exit(1);
    }
    const mnemonic = mnemonicStr.split(' ');

    const keyPair = await mnemonicToPrivateKey(mnemonic);

    const client = new TonClient({
        endpoint: 'https://testnet.toncenter.com/api/v2/jsonRPC',
    });

    const wallet = WalletContractV5R1.create({
        publicKey: keyPair.publicKey,
    });

    const walletContract = client.open(wallet);
    const walletAddress = wallet.address.toString({ testOnly: false, bounceable: false });

    console.log('Wallet address:', walletAddress);

    // Wait a bit to avoid rate limit
    await new Promise(r => setTimeout(r, 2000));

    const balance = await walletContract.getBalance();
    console.log('Balance:', (Number(balance) / 1e9).toFixed(4), 'TON');

    // Compile contract
    console.log('\nCompiling ConsultationEscrow...');
    const code = await compile('ConsultationEscrow');

    // Create escrow instance
    const escrow = ConsultationEscrow.createFromConfig(
        {
            client: wallet.address,
            agent: wallet.address,
            arbiter: wallet.address,
            amount: toNano('0.5'),
        },
        code
    );

    console.log('Escrow address:', escrow.address.toString({ testOnly: true }));

    // Deploy
    console.log('\nDeploying...');
    await new Promise(r => setTimeout(r, 2000));

    const seqno = await walletContract.getSeqno();
    console.log('Wallet seqno:', seqno);

    await walletContract.sendTransfer({
        seqno,
        secretKey: keyPair.secretKey,
        sendMode: SendMode.PAY_GAS_SEPARATELY,
        messages: [
            internal({
                to: escrow.address,
                value: toNano('0.05'),
                init: escrow.init,
                bounce: false,
            }),
        ],
    });

    console.log('Transaction sent. Waiting for deploy confirmation...');

    // Wait for deploy
    let attempts = 0;
    while (attempts < 30) {
        await new Promise(r => setTimeout(r, 3000));
        try {
            const state = await client.getContractState(escrow.address);
            if (state.state === 'active') {
                console.log('\n✅ Contract deployed successfully!');
                console.log('Address:', escrow.address.toString({ testOnly: true }));
                console.log('Explorer: https://testnet.tonviewer.com/' + escrow.address.toString({ testOnly: true, bounceable: true }));
                return;
            }
        } catch (e) {
            // Rate limit or network error, just retry
        }
        attempts++;
        process.stdout.write('.');
    }
    console.log('\n⏱️ Timeout. Check explorer:');
    console.log('https://testnet.tonviewer.com/' + escrow.address.toString({ testOnly: true, bounceable: true }));
}

main().catch(console.error);
