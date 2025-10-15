const hre = require("hardhat");

async function main() {
    console.log("🚀 Starting deployment...");

    // Get the contract factories
    const UniversityToken = await hre.ethers.getContractFactory("UniversityToken");
    const VotingSystem = await hre.ethers.getContractFactory("VotingSystem");

    // Get the deployer account
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);
    console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

    // Deploy UniversityToken
    console.log("\n📄 Deploying UniversityToken...");
    const universityToken = await UniversityToken.deploy();
    await universityToken.waitForDeployment();
    const tokenAddress = await universityToken.getAddress();
    console.log("✅ UniversityToken deployed to:", tokenAddress);

    // Deploy VotingSystem
    console.log("\n🗳️ Deploying VotingSystem...");
    const votingSystem = await VotingSystem.deploy(tokenAddress);
    await votingSystem.waitForDeployment();
    const votingAddress = await votingSystem.getAddress();
    console.log("✅ VotingSystem deployed to:", votingAddress);

    // Create some test accounts and distribute tokens
    console.log("\n👥 Setting up test accounts...");
    const accounts = await hre.ethers.getSigners();

    // Distribute tokens to test accounts (skip deployer as they already have all tokens)
    const testAccounts = accounts.slice(1, 6); // Get 5 test accounts

    for (let i = 0; i < testAccounts.length; i++) {
        const amount = hre.ethers.parseEther((1000 + i * 500).toString()); // 1000, 1500, 2000, 2500, 3000 tokens
        await universityToken.transfer(testAccounts[i].address, amount);
        console.log(`✅ Sent ${hre.ethers.formatEther(amount)} UTK to ${testAccounts[i].address}`);
    }

    // Create some sample proposals
    console.log("\n📋 Creating sample proposals...");

    const proposals = [
        {
            title: "Should we have pizza for lunch?",
            description: "Vote on whether the university cafeteria should serve pizza for lunch every Friday."
        },
        {
            title: "Extend library hours",
            description: "Should the library stay open until midnight during exam periods?"
        },
        {
            title: "New computer lab equipment",
            description: "Should we invest in new high-performance computers for the computer science lab?"
        }
    ];

    for (let i = 0; i < proposals.length; i++) {
        await votingSystem.connect(testAccounts[i]).createProposal(
            proposals[i].title,
            proposals[i].description
        );
        console.log(`✅ Created proposal: "${proposals[i].title}"`);
    }

    // Save deployment info
    const deploymentInfo = {
        network: hre.network.name,
        chainId: Number(await hre.ethers.provider.getNetwork().then(n => n.chainId)),
        deployer: deployer.address,
        contracts: {
            UniversityToken: {
                address: tokenAddress
            },
            VotingSystem: {
                address: votingAddress
            }
        },
        testAccounts: testAccounts.map(acc => ({
            address: acc.address,
            privateKey: acc.privateKey
        }))
    };

    // Write deployment info to file
    const fs = require('fs');
    fs.writeFileSync(
        './frontend/deployment-info.json',
        JSON.stringify(deploymentInfo, null, 2)
    );

    console.log("\n🎉 Deployment completed successfully!");
    console.log("\n📊 Deployment Summary:");
    console.log("====================");
    console.log(`Network: ${deploymentInfo.network}`);
    console.log(`Chain ID: ${deploymentInfo.chainId}`);
    console.log(`UniversityToken: ${tokenAddress}`);
    console.log(`VotingSystem: ${votingAddress}`);
    console.log(`Test Accounts: ${testAccounts.length}`);
    console.log(`Sample Proposals: ${proposals.length}`);

    console.log("\n🔗 Contract Addresses for Frontend:");
    console.log(`const TOKEN_ADDRESS = "${tokenAddress}";`);
    console.log(`const VOTING_ADDRESS = "${votingAddress}";`);

    console.log("\n📁 Deployment info saved to: ./frontend/deployment-info.json");
    console.log("\n🚀 Next steps:");
    console.log("1. Start the local blockchain: npm run node");
    console.log("2. Deploy to local network: npm run deploy:local");
    console.log("3. Start the web interface: npm run start");
    console.log("4. Open http://localhost:3000 in your browser");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Deployment failed:", error);
        process.exit(1);
    });
