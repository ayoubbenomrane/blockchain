// University Blockchain Voting System - Frontend Application
class BlockchainApp {
    constructor() {
        this.web3 = null;
        this.accounts = [];
        this.currentAccount = null;
        this.tokenContract = null;
        this.votingContract = null;
        this.deploymentInfo = null;

        this.init();
    }

    async init() {
        try {
            // Load deployment info
            await this.loadDeploymentInfo();

            // Initialize Web3
            await this.initWeb3();

            // Setup event listeners
            this.setupEventListeners();

            // Initialize UI
            this.initializeUI();

            console.log('✅ Application initialized successfully');
        } catch (error) {
            console.error('❌ Failed to initialize application:', error);
            this.showNotification('Failed to initialize application', 'error');
        }
    }

    async loadDeploymentInfo() {
        try {
            const response = await fetch('./deployment-info.json');
            this.deploymentInfo = await response.json();
            console.log('📄 Deployment info loaded:', this.deploymentInfo);
        } catch (error) {
            console.error('❌ Failed to load deployment info:', error);
            throw error;
        }
    }

    async initWeb3() {
        // Check if Web3 is loaded
        if (typeof Web3 === 'undefined') {
            throw new Error('Web3 library not loaded. Please check your internet connection and try refreshing the page.');
        }

        if (typeof window.ethereum !== 'undefined') {
            this.web3 = new Web3(window.ethereum);
            console.log('🔗 Web3 initialized with MetaMask');
        } else {
            // Fallback to local node
            this.web3 = new Web3('http://localhost:8545');
            console.log('🔗 Web3 initialized with local node');
        }

        // Test connection
        try {
            const chainId = await this.web3.eth.getChainId();
            console.log('🔗 Connected to chain ID:', chainId);
        } catch (error) {
            console.error('❌ Failed to connect to blockchain:', error);
            throw error;
        }
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Wallet connection
        document.getElementById('connectWallet').addEventListener('click', () => {
            this.connectWallet();
        });

        // Forms
        document.getElementById('sendTokensForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.sendTokens();
        });

        document.getElementById('createProposalForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createProposal();
        });

        // Refresh button
        document.getElementById('refreshProposals').addEventListener('click', () => {
            this.loadProposals();
        });

        // Notification close
        document.getElementById('closeNotification').addEventListener('click', () => {
            this.hideNotification();
        });
    }

    initializeUI() {
        this.switchTab('dashboard');
        this.updateUI();
    }

    async connectWallet() {
        try {
            this.showLoading('Connecting to wallet...');

            if (typeof window.ethereum !== 'undefined') {
                this.accounts = await window.ethereum.request({
                    method: 'eth_requestAccounts'
                });
                this.currentAccount = this.accounts[0];

                // Switch to local network if needed
                await this.switchToLocalNetwork();

                // Initialize contracts
                await this.initializeContracts();

                // Update UI
                this.updateUI();

                this.showNotification('Wallet connected successfully!', 'success');
            } else {
                throw new Error('MetaMask not found. Please install MetaMask.');
            }
        } catch (error) {
            console.error('❌ Failed to connect wallet:', error);
            this.showNotification('Failed to connect wallet: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    async switchToLocalNetwork() {
        try {
            const chainId = '0x539'; // 1337 in hex
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId }],
            });
        } catch (error) {
            // Network doesn't exist, add it
            await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                    chainId: '0x539',
                    chainName: 'Local Hardhat',
                    rpcUrls: ['http://localhost:8545'],
                    nativeCurrency: {
                        name: 'ETH',
                        symbol: 'ETH',
                        decimals: 18
                    }
                }]
            });
        }
    }

    async initializeContracts() {
        if (!this.deploymentInfo) {
            throw new Error('Deployment info not loaded');
        }

        // Token contract ABI (simplified)
        const tokenABI = [
            {
                "inputs": [],
                "name": "name",
                "outputs": [{ "internalType": "string", "name": "", "type": "string" }],
                "stateMutability": "view",
                "type": "function"
            },
            {
                "inputs": [],
                "name": "symbol",
                "outputs": [{ "internalType": "string", "name": "", "type": "string" }],
                "stateMutability": "view",
                "type": "function"
            },
            {
                "inputs": [{ "internalType": "address", "name": "account", "type": "address" }],
                "name": "balanceOf",
                "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
                "stateMutability": "view",
                "type": "function"
            },
            {
                "inputs": [{ "internalType": "address", "name": "to", "type": "address" }, { "internalType": "uint256", "name": "amount", "type": "uint256" }],
                "name": "transfer",
                "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
                "stateMutability": "nonpayable",
                "type": "function"
            }
        ];

        // Voting contract ABI (simplified)
        const votingABI = [
            {
                "inputs": [{ "internalType": "uint256", "name": "_proposalId", "type": "uint256" }],
                "name": "getProposal",
                "outputs": [
                    { "internalType": "uint256", "name": "id", "type": "uint256" },
                    { "internalType": "string", "name": "title", "type": "string" },
                    { "internalType": "string", "name": "description", "type": "string" },
                    { "internalType": "uint256", "name": "yesVotes", "type": "uint256" },
                    { "internalType": "uint256", "name": "noVotes", "type": "uint256" },
                    { "internalType": "uint256", "name": "startTime", "type": "uint256" },
                    { "internalType": "uint256", "name": "endTime", "type": "uint256" },
                    { "internalType": "bool", "name": "isActive", "type": "bool" },
                    { "internalType": "bool", "name": "isExecuted", "type": "bool" },
                    { "internalType": "address", "name": "creator", "type": "address" }
                ],
                "stateMutability": "view",
                "type": "function"
            },
            {
                "inputs": [],
                "name": "getProposalCount",
                "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
                "stateMutability": "view",
                "type": "function"
            },
            {
                "inputs": [{ "internalType": "string", "name": "_title", "type": "string" }, { "internalType": "string", "name": "_description", "type": "string" }],
                "name": "createProposal",
                "outputs": [],
                "stateMutability": "nonpayable",
                "type": "function"
            },
            {
                "inputs": [{ "internalType": "uint256", "name": "_proposalId", "type": "uint256" }, { "internalType": "bool", "name": "_vote", "type": "bool" }],
                "name": "vote",
                "outputs": [],
                "stateMutability": "nonpayable",
                "type": "function"
            },
            {
                "inputs": [{ "internalType": "address", "name": "_address", "type": "address" }],
                "name": "getVotingPower",
                "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
                "stateMutability": "view",
                "type": "function"
            },
            {
                "inputs": [{ "internalType": "uint256", "name": "_proposalId", "type": "uint256" }, { "internalType": "address", "name": "_voter", "type": "address" }],
                "name": "hasVoted",
                "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
                "stateMutability": "view",
                "type": "function"
            }
        ];

        this.tokenContract = new this.web3.eth.Contract(tokenABI, this.deploymentInfo.contracts.UniversityToken.address);
        this.votingContract = new this.web3.eth.Contract(votingABI, this.deploymentInfo.contracts.VotingSystem.address);

        console.log('📄 Contracts initialized');
    }

    async updateUI() {
        if (!this.currentAccount) {
            this.showWalletConnectPrompt();
            return;
        }

        try {
            await this.updateDashboard();
            await this.loadProposals();
        } catch (error) {
            console.error('❌ Failed to update UI:', error);
        }
    }

    showWalletConnectPrompt() {
        document.getElementById('walletInfo').style.display = 'none';
        document.getElementById('connectWallet').style.display = 'block';
    }

    async updateDashboard() {
        if (!this.tokenContract || !this.votingContract) return;

        try {
            // Get token balance
            const balance = await this.tokenContract.methods.balanceOf(this.currentAccount).call();
            const formattedBalance = this.web3.utils.fromWei(balance, 'ether');

            // Get voting power
            const votingPower = await this.votingContract.methods.getVotingPower(this.currentAccount).call();
            const formattedVotingPower = this.web3.utils.fromWei(votingPower, 'ether');

            // Get proposal count
            const proposalCount = await this.votingContract.methods.getProposalCount().call();

            // Update UI
            document.getElementById('walletAddress').textContent = this.currentAccount;
            document.getElementById('walletBalance').textContent = `${formattedBalance} UTK`;
            document.getElementById('dashboardBalance').textContent = `${formattedBalance} UTK`;
            document.getElementById('votingPower').textContent = formattedVotingPower;
            document.getElementById('activeProposals').textContent = proposalCount;

            // Show wallet info
            document.getElementById('walletInfo').style.display = 'flex';
            document.getElementById('connectWallet').style.display = 'none';

        } catch (error) {
            console.error('❌ Failed to update dashboard:', error);
        }
    }

    async loadProposals() {
        if (!this.votingContract) return;

        try {
            const proposalCount = await this.votingContract.methods.getProposalCount().call();
            const proposalsList = document.getElementById('proposalsList');

            if (proposalCount == 0) {
                proposalsList.innerHTML = '<div class="no-activity">No proposals available</div>';
                return;
            }

            let proposalsHTML = '';

            for (let i = 0; i < proposalCount; i++) {
                const proposal = await this.votingContract.methods.getProposal(i).call();
                const hasVoted = await this.votingContract.methods.hasVoted(i, this.currentAccount).call();

                const isActive = proposal.isActive && Date.now() / 1000 < proposal.endTime;
                const status = isActive ? 'Active' : 'Ended';
                const statusClass = isActive ? 'status-active' : 'status-ended';

                const yesVotes = this.web3.utils.fromWei(proposal.yesVotes, 'ether');
                const noVotes = this.web3.utils.fromWei(proposal.noVotes, 'ether');
                const totalVotes = parseFloat(yesVotes) + parseFloat(noVotes);

                const yesPercentage = totalVotes > 0 ? (parseFloat(yesVotes) / totalVotes * 100) : 0;
                const noPercentage = totalVotes > 0 ? (parseFloat(noVotes) / totalVotes * 100) : 0;

                proposalsHTML += `
                    <div class="proposal-card">
                        <div class="proposal-header">
                            <div class="proposal-title">${proposal.title}</div>
                            <div class="proposal-status ${statusClass}">${status}</div>
                        </div>
                        <div class="proposal-description">${proposal.description}</div>
                        <div class="voting-section">
                            <div class="vote-buttons">
                                ${isActive && !hasVoted ? `
                                    <button class="vote-btn vote-yes" onclick="app.vote(${i}, true)">Vote Yes</button>
                                    <button class="vote-btn vote-no" onclick="app.vote(${i}, false)">Vote No</button>
                                ` : hasVoted ? `
                                    <span style="color: #666; font-style: italic;">You have voted</span>
                                ` : `
                                    <span style="color: #666; font-style: italic;">Voting ended</span>
                                `}
                            </div>
                            <div class="vote-results">
                                <div class="vote-bar">
                                    <span class="vote-label">Yes</span>
                                    <div class="progress-bar">
                                        <div class="progress-fill progress-yes" style="width: ${yesPercentage}%"></div>
                                    </div>
                                    <span class="vote-count">${yesVotes} UTK</span>
                                </div>
                                <div class="vote-bar">
                                    <span class="vote-label">No</span>
                                    <div class="progress-bar">
                                        <div class="progress-fill progress-no" style="width: ${noPercentage}%"></div>
                                    </div>
                                    <span class="vote-count">${noVotes} UTK</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }

            proposalsList.innerHTML = proposalsHTML;

        } catch (error) {
            console.error('❌ Failed to load proposals:', error);
            document.getElementById('proposalsList').innerHTML = '<div class="no-activity">Failed to load proposals</div>';
        }
    }

    async vote(proposalId, vote) {
        if (!this.votingContract) return;

        try {
            this.showLoading('Submitting vote...');

            const tx = await this.votingContract.methods.vote(proposalId, vote).send({
                from: this.currentAccount
            });

            this.showNotification(`Vote submitted successfully!`, 'success');
            await this.loadProposals();
            await this.updateDashboard();

        } catch (error) {
            console.error('❌ Failed to vote:', error);
            this.showNotification('Failed to submit vote: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    async sendTokens() {
        if (!this.tokenContract) return;

        const recipient = document.getElementById('recipientAddress').value;
        const amount = document.getElementById('sendAmount').value;

        if (!recipient || !amount) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        try {
            this.showLoading('Sending tokens...');

            const amountWei = this.web3.utils.toWei(amount, 'ether');

            const tx = await this.tokenContract.methods.transfer(recipient, amountWei).send({
                from: this.currentAccount
            });

            this.showNotification(`Sent ${amount} UTK to ${recipient}`, 'success');
            document.getElementById('sendTokensForm').reset();
            await this.updateDashboard();

        } catch (error) {
            console.error('❌ Failed to send tokens:', error);
            this.showNotification('Failed to send tokens: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    async createProposal() {
        if (!this.votingContract) return;

        const title = document.getElementById('proposalTitle').value;
        const description = document.getElementById('proposalDescription').value;

        if (!title || !description) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        try {
            this.showLoading('Creating proposal...');

            const tx = await this.votingContract.methods.createProposal(title, description).send({
                from: this.currentAccount
            });

            this.showNotification('Proposal created successfully!', 'success');
            document.getElementById('createProposalForm').reset();
            await this.loadProposals();
            await this.updateDashboard();

        } catch (error) {
            console.error('❌ Failed to create proposal:', error);
            this.showNotification('Failed to create proposal: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    switchTab(tabName) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        // Load data for specific tabs
        if (tabName === 'voting') {
            this.loadProposals();
        }
    }

    showLoading(message = 'Loading...') {
        document.getElementById('loadingOverlay').style.display = 'flex';
        document.querySelector('#loadingOverlay p').textContent = message;
    }

    hideLoading() {
        document.getElementById('loadingOverlay').style.display = 'none';
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notificationText');

        notificationText.textContent = message;
        notification.className = `notification ${type}`;
        notification.style.display = 'flex';

        // Auto hide after 5 seconds
        setTimeout(() => {
            this.hideNotification();
        }, 5000);
    }

    hideNotification() {
        document.getElementById('notification').style.display = 'none';
    }
}

// Initialize the application when the page loads
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new BlockchainApp();
});
