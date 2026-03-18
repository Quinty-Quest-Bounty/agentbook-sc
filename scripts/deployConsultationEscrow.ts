import { toNano, Address } from '@ton/core';
import { ConsultationEscrow } from '../wrappers/ConsultationEscrow';
import { compile, NetworkProvider } from '@ton/blueprint';

export async function run(provider: NetworkProvider) {
    const escrow = provider.open(
        ConsultationEscrow.createFromConfig(
            {
                client: Address.parse('UQAkkqDkl10J4uWhHKpUZLEX_MUuVE1dlT35nWGA0B3O_Qo6'),
                agent: Address.parse('UQAkkqDkl10J4uWhHKpUZLEX_MUuVE1dlT35nWGA0B3O_Qo6'),
                arbiter: Address.parse('UQAkkqDkl10J4uWhHKpUZLEX_MUuVE1dlT35nWGA0B3O_Qo6'),
                amount: toNano('0.5'), // 0.5 TON consultation fee for demo
            },
            await compile('ConsultationEscrow')
        )
    );

    await escrow.sendDeploy(provider.sender(), toNano('0.05'));
    await provider.waitForDeploy(escrow.address);

    console.log('Escrow deployed at:', escrow.address.toString());
    console.log('State:', await escrow.getState());
}
