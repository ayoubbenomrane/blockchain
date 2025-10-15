const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("UniversityToken", function () {
    let universityToken;
    let owner;
    let addr1;
    let addr2;
    let addrs;

    beforeEach(async function () {
        [owner, addr1, addr2, ...addrs] = await ethers.getSigners();

        const UniversityToken = await ethers.getContractFactory("UniversityToken");
        universityToken = await UniversityToken.deploy();
        await universityToken.waitForDeployment();
    });

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            expect(await universityToken.owner()).to.equal(owner.address);
        });

        it("Should assign the total supply of tokens to the owner", async function () {
            const ownerBalance = await universityToken.balanceOf(owner.address);
            expect(await universityToken.totalSupply()).to.equal(ownerBalance);
        });

        it("Should have correct name and symbol", async function () {
            expect(await universityToken.name()).to.equal("University Token");
            expect(await universityToken.symbol()).to.equal("UTK");
        });

        it("Should have correct initial supply", async function () {
            const totalSupply = await universityToken.totalSupply();
            expect(totalSupply).to.equal(ethers.parseEther("1000000")); // 1 million tokens
        });
    });

    describe("Transactions", function () {
        it("Should transfer tokens between accounts", async function () {
            await universityToken.transfer(addr1.address, ethers.parseEther("50"));
            const addr1Balance = await universityToken.balanceOf(addr1.address);
            expect(addr1Balance).to.equal(ethers.parseEther("50"));
        });

        it("Should fail if sender doesn't have enough tokens", async function () {
            const initialOwnerBalance = await universityToken.balanceOf(owner.address);

            await expect(
                universityToken.connect(addr1).transfer(owner.address, ethers.parseEther("1"))
            ).to.be.revertedWithCustomError(universityToken, "ERC20InsufficientBalance");
        });

        it("Should update balances after transfers", async function () {
            const initialOwnerBalance = await universityToken.balanceOf(owner.address);

            await universityToken.transfer(addr1.address, ethers.parseEther("100"));
            await universityToken.transfer(addr2.address, ethers.parseEther("50"));

            const finalOwnerBalance = await universityToken.balanceOf(owner.address);
            expect(finalOwnerBalance).to.equal(initialOwnerBalance - ethers.parseEther("150"));

            const addr1Balance = await universityToken.balanceOf(addr1.address);
            expect(addr1Balance).to.equal(ethers.parseEther("100"));

            const addr2Balance = await universityToken.balanceOf(addr2.address);
            expect(addr2Balance).to.equal(ethers.parseEther("50"));
        });
    });

    describe("Minting", function () {
        it("Should allow owner to mint tokens", async function () {
            const initialSupply = await universityToken.totalSupply();
            await universityToken.mint(addr1.address, ethers.parseEther("1000"));

            const newSupply = await universityToken.totalSupply();
            expect(newSupply).to.equal(initialSupply + ethers.parseEther("1000"));

            const addr1Balance = await universityToken.balanceOf(addr1.address);
            expect(addr1Balance).to.equal(ethers.parseEther("1000"));
        });

        it("Should not allow non-owner to mint tokens", async function () {
            await expect(
                universityToken.connect(addr1).mint(addr2.address, ethers.parseEther("1000"))
            ).to.be.revertedWithCustomError(universityToken, "OwnableUnauthorizedAccount");
        });
    });

    describe("Burning", function () {
        it("Should allow users to burn their own tokens", async function () {
            await universityToken.transfer(addr1.address, ethers.parseEther("100"));
            const initialBalance = await universityToken.balanceOf(addr1.address);

            await universityToken.connect(addr1).burn(ethers.parseEther("50"));
            const finalBalance = await universityToken.balanceOf(addr1.address);

            expect(finalBalance).to.equal(initialBalance - ethers.parseEther("50"));
        });
    });

    describe("Batch Transfer", function () {
        it("Should transfer tokens to multiple addresses", async function () {
            const recipients = [addr1.address, addr2.address];
            const amounts = [ethers.parseEther("100"), ethers.parseEther("200")];

            await universityToken.batchTransfer(recipients, amounts);

            expect(await universityToken.balanceOf(addr1.address)).to.equal(ethers.parseEther("100"));
            expect(await universityToken.balanceOf(addr2.address)).to.equal(ethers.parseEther("200"));
        });

        it("Should fail if arrays length mismatch", async function () {
            const recipients = [addr1.address, addr2.address];
            const amounts = [ethers.parseEther("100")]; // Only one amount

            await expect(
                universityToken.batchTransfer(recipients, amounts)
            ).to.be.revertedWith("Arrays length mismatch");
        });
    });
});
