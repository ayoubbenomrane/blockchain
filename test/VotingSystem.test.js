const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VotingSystem", function () {
    let universityToken;
    let votingSystem;
    let owner;
    let addr1;
    let addr2;
    let addr3;
    let addrs;

    beforeEach(async function () {
        [owner, addr1, addr2, addr3, ...addrs] = await ethers.getSigners();

        // Deploy UniversityToken
        const UniversityToken = await ethers.getContractFactory("UniversityToken");
        universityToken = await UniversityToken.deploy();
        await universityToken.waitForDeployment();

        // Deploy VotingSystem
        const VotingSystem = await ethers.getContractFactory("VotingSystem");
        votingSystem = await VotingSystem.deploy(await universityToken.getAddress());
        await votingSystem.waitForDeployment();

        // Distribute tokens to test accounts
        await universityToken.transfer(addr1.address, ethers.parseEther("1000"));
        await universityToken.transfer(addr2.address, ethers.parseEther("500"));
        await universityToken.transfer(addr3.address, ethers.parseEther("200"));
    });

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await votingSystem.owner()).to.equal(owner.address);
        });

        it("Should set the correct token address", async function () {
            expect(await votingSystem.token()).to.equal(await universityToken.getAddress());
        });

        it("Should start with zero proposals", async function () {
            expect(await votingSystem.getProposalCount()).to.equal(0);
        });
    });

    describe("Proposal Creation", function () {
        it("Should create a new proposal", async function () {
            await votingSystem.connect(addr1).createProposal(
                "Test Proposal",
                "This is a test proposal for voting"
            );

            expect(await votingSystem.getProposalCount()).to.equal(1);

            const proposal = await votingSystem.getProposal(0);
            expect(proposal.title).to.equal("Test Proposal");
            expect(proposal.description).to.equal("This is a test proposal for voting");
            expect(proposal.creator).to.equal(addr1.address);
            expect(proposal.isActive).to.be.true;
        });

        it("Should not allow empty title", async function () {
            await expect(
                votingSystem.connect(addr1).createProposal("", "Description")
            ).to.be.revertedWith("Title cannot be empty");
        });

        it("Should not allow empty description", async function () {
            await expect(
                votingSystem.connect(addr1).createProposal("Title", "")
            ).to.be.revertedWith("Description cannot be empty");
        });
    });

    describe("Voting", function () {
        beforeEach(async function () {
            await votingSystem.connect(addr1).createProposal(
                "Test Proposal",
                "This is a test proposal for voting"
            );
        });

        it("Should allow voting with tokens", async function () {
            await votingSystem.connect(addr1).vote(0, true);

            const proposal = await votingSystem.getProposal(0);
            expect(proposal.yesVotes).to.equal(ethers.parseEther("1000"));
            expect(proposal.noVotes).to.equal(0);

            expect(await votingSystem.hasVoted(0, addr1.address)).to.be.true;
        });

        it("Should not allow voting without tokens", async function () {
            const addrWithoutTokens = addrs[0];
            await expect(
                votingSystem.connect(addrWithoutTokens).vote(0, true)
            ).to.be.revertedWith("No tokens to vote with");
        });

        it("Should not allow double voting", async function () {
            await votingSystem.connect(addr1).vote(0, true);

            await expect(
                votingSystem.connect(addr1).vote(0, false)
            ).to.be.revertedWith("Already voted on this proposal");
        });

        it("Should accumulate votes correctly", async function () {
            await votingSystem.connect(addr1).vote(0, true);  // 1000 tokens
            await votingSystem.connect(addr2).vote(0, false); // 500 tokens
            await votingSystem.connect(addr3).vote(0, true);  // 200 tokens

            const proposal = await votingSystem.getProposal(0);
            expect(proposal.yesVotes).to.equal(ethers.parseEther("1200")); // 1000 + 200
            expect(proposal.noVotes).to.equal(ethers.parseEther("500"));
        });
    });

    describe("Proposal Execution", function () {
        beforeEach(async function () {
            await votingSystem.connect(addr1).createProposal(
                "Test Proposal",
                "This is a test proposal for voting"
            );
        });

        it("Should not allow execution before voting ends", async function () {
            await expect(
                votingSystem.executeProposal(0)
            ).to.be.revertedWith("Voting period has not ended");
        });

        it("Should execute proposal after voting period", async function () {
            // Fast forward time to after voting period
            await ethers.provider.send("evm_increaseTime", [7 * 24 * 60 * 60 + 1]); // 7 days + 1 second
            await ethers.provider.send("evm_mine");

            await votingSystem.executeProposal(0);

            const proposal = await votingSystem.getProposal(0);
            expect(proposal.isActive).to.be.false;
            expect(proposal.isExecuted).to.be.true;
        });
    });

    describe("Voting Power", function () {
        it("Should return correct voting power", async function () {
            const votingPower = await votingSystem.getVotingPower(addr1.address);
            expect(votingPower).to.equal(ethers.parseEther("1000"));
        });

        it("Should update voting power after token transfer", async function () {
            await universityToken.connect(addr1).transfer(addr2.address, ethers.parseEther("200"));

            const addr1Power = await votingSystem.getVotingPower(addr1.address);
            const addr2Power = await votingSystem.getVotingPower(addr2.address);

            expect(addr1Power).to.equal(ethers.parseEther("800"));
            expect(addr2Power).to.equal(ethers.parseEther("700"));
        });
    });

    describe("Edge Cases", function () {
        it("Should handle non-existent proposal", async function () {
            await expect(
                votingSystem.getProposal(999)
            ).to.be.revertedWith("Proposal does not exist");
        });

        it("Should handle voting on non-existent proposal", async function () {
            await expect(
                votingSystem.connect(addr1).vote(999, true)
            ).to.be.revertedWith("Proposal does not exist");
        });
    });
});
