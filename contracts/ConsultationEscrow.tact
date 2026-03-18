import "@stdlib/deploy";

message Fund {
    queryId: Int as uint64;
}

message Release {
    queryId: Int as uint64;
}

message Refund {
    queryId: Int as uint64;
}

contract ConsultationEscrow with Deployable {

    client: Address;
    agent: Address;
    arbiter: Address;
    amount: Int as coins;
    funded: Bool;
    completed: Bool;

    init(client: Address, agent: Address, arbiter: Address, amount: Int) {
        self.client = client;
        self.agent = agent;
        self.arbiter = arbiter;
        self.amount = amount;
        self.funded = false;
        self.completed = false;
    }

    receive(msg: Fund) {
        require(sender() == self.client, "Only client can fund");
        require(context().value >= self.amount, "Insufficient funds");
        require(!self.funded, "Already funded");
        self.funded = true;
    }

    receive(msg: Release) {
        require(
            sender() == self.client || sender() == self.arbiter,
            "Only client or arbiter can release"
        );
        require(self.funded, "Not funded");
        require(!self.completed, "Already completed");
        self.completed = true;
        send(SendParameters{
            to: self.agent,
            value: 0,
            mode: SendRemainingBalance + SendIgnoreErrors,
            bounce: false,
            body: "Consultation payment released".asComment(),
        });
    }

    receive(msg: Refund) {
        require(
            sender() == self.agent || sender() == self.arbiter,
            "Only agent or arbiter can refund"
        );
        require(self.funded, "Not funded");
        require(!self.completed, "Already completed");
        self.completed = true;
        send(SendParameters{
            to: self.client,
            value: 0,
            mode: SendRemainingBalance + SendIgnoreErrors,
            bounce: false,
            body: "Consultation refunded".asComment(),
        });
    }

    get fun state(): Int {
        if (!self.funded) { return 0; }
        if (!self.completed) { return 1; }
        return 2;
    }

    get fun details(): EscrowDetails {
        return EscrowDetails{
            client: self.client,
            agent: self.agent,
            arbiter: self.arbiter,
            amount: self.amount,
            funded: self.funded,
            completed: self.completed
        };
    }
}

struct EscrowDetails {
    client: Address;
    agent: Address;
    arbiter: Address;
    amount: Int as coins;
    funded: Bool;
    completed: Bool;
}
