import { toNano, Address } from '@ton/core';
import { ConsultationEscrow } from '../wrappers/ConsultationEscrow';
import { compile, NetworkProvider } from '@ton/blueprint';

export async function run(provider: NetworkProvider) {
    const escrow = provider.open(
        ConsultationEscrow.createFromConfig(
            {
                client: Address.parse('0QA...'), // Replace with test client address
                agent: Address.parse('0QB...'),  // Replace with test agent address
                arbiter: Address.parse('0QC...'), // Replace with platform/arbiter address
                amount: toNano('1'), // 1 TON consultation fee
            },
            await compile('ConsultationEscrow')
        )
    );

    await escrow.sendDeploy(provider.sender(), toNano('0.05'));
    await provider.waitForDeploy(escrow.address);

    console.log('Escrow deployed at:', escrow.address.toString());
    console.log('State:', await escrow.getState());
}
