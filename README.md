# 🏛️ University Blockchain Voting System

A complete blockchain application with smart contracts and web interface for university assignments. This project demonstrates token-based voting, smart contract deployment, and Web3 integration.

## 🎯 Project Overview

This project includes:

- **University Token (UTK)**: A custom ERC-20 token for voting power
- **Voting System**: Decentralized voting with token-weighted votes
- **Web Interface**: Modern, responsive frontend with vanilla CSS
- **Complete Testing**: Comprehensive test suite for all contracts

## 🚀 Features

### Smart Contracts

- ✅ **UniversityToken**: ERC-20 token with minting, burning, and batch transfers
- ✅ **VotingSystem**: Token-weighted voting with time-limited proposals
- ✅ **Access Control**: Owner-only functions and proper permissions
- ✅ **Event Logging**: Complete event system for transparency

### Web Interface

- ✅ **Modern UI**: Beautiful, responsive design with vanilla CSS
- ✅ **Wallet Integration**: MetaMask connection and local network support
- ✅ **Real-time Updates**: Live voting results and balance updates
- ✅ **Transaction Management**: Send tokens and create proposals
- ✅ **Dashboard**: Overview of balances, voting power, and activity

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MetaMask** browser extension (for wallet connection)
- **Git** (for cloning the repository)

## 🛠️ Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Compile Smart Contracts

```bash
npm run compile
```

### 3. Run Tests

```bash
npm run test
```

### 4. Start Local Blockchain

```bash
npm run node
```

Keep this terminal open - it runs the local Hardhat network.

### 5. Deploy Contracts (in a new terminal)

```bash
npm run deploy:local
```

### 6. Start Web Interface

```bash
npm run start
```

### 7. Open in Browser

Navigate to `http://localhost:3000` in your browser.

## 🎮 How to Use

### For Your Teacher/Demonstration

1. **Open the Web Interface**

   - Go to `http://localhost:3000`
   - You'll see a beautiful, modern interface

2. **Connect Wallet**

   - Click "Connect Wallet" button
   - MetaMask will open (install if needed)
   - Connect to the local network (chain ID: 1337)

3. **Explore the Dashboard**

   - View your token balance
   - See your voting power
   - Check active proposals

4. **Vote on Proposals**

   - Go to "Voting" tab
   - See sample proposals (pizza, library hours, etc.)
   - Click "Vote Yes" or "Vote No"
   - Watch results update in real-time

5. **Send Tokens**

   - Go to "Tokens" tab
   - Enter recipient address and amount
   - Send tokens to other accounts

6. **Create New Proposals**
   - Go to "Create Proposal" tab
   - Enter title and description
   - Create your own voting proposal

### For Development

1. **Test Accounts**: The deployment script creates 5 test accounts with different token amounts
2. **Contract Addresses**: Check `frontend/deployment-info.json` for deployed addresses
3. **Local Network**: All transactions happen on local Hardhat network (no real ETH needed)

## 📁 Project Structure

```
project/
├── contracts/                 # Smart contracts
│   ├── UniversityToken.sol   # ERC-20 token contract
│   └── VotingSystem.sol      # Voting system contract
├── test/                     # Test files
│   ├── UniversityToken.test.js
│   └── VotingSystem.test.js
├── scripts/                  # Deployment scripts
│   └── deploy.js
├── frontend/                 # Web interface
│   ├── index.html           # Main HTML file
│   ├── styles.css           # Vanilla CSS styles
│   ├── app.js               # JavaScript application
│   └── deployment-info.json # Contract addresses
├── hardhat.config.js        # Hardhat configuration
├── package.json             # Dependencies
└── README.md               # This file
```

## 🔧 Technical Details

### Smart Contracts

- **Solidity Version**: 0.8.19
- **OpenZeppelin**: Latest version for security
- **Gas Optimization**: Enabled with 200 runs
- **Events**: Complete event logging for transparency

### Frontend

- **Web3.js**: Latest version for blockchain interaction
- **Vanilla CSS**: No frameworks, pure CSS with modern features
- **Responsive Design**: Works on desktop and mobile
- **Real-time Updates**: Live data from blockchain

### Testing

- **Hardhat**: Complete test suite
- **Coverage**: All functions tested
- **Edge Cases**: Error handling and edge cases covered

## 🎓 Educational Value

This project demonstrates:

1. **Smart Contract Development**

   - ERC-20 token implementation
   - Complex state management
   - Access control patterns
   - Event logging

2. **Web3 Integration**

   - Wallet connection
   - Contract interaction
   - Transaction handling
   - Real-time updates

3. **Full-Stack Development**

   - Frontend/backend integration
   - Modern web development
   - Responsive design
   - User experience

4. **Blockchain Concepts**
   - Token economics
   - Governance systems
   - Decentralized applications
   - Smart contract security

## 🚨 Troubleshooting

### Common Issues

1. **MetaMask Connection Failed**

   - Make sure MetaMask is installed
   - Check if local network is running
   - Verify chain ID is 1337

2. **Contracts Not Deployed**

   - Run `npm run node` first
   - Then run `npm run deploy:local`
   - Check terminal for deployment addresses

3. **Web Interface Not Loading**

   - Make sure you're on `http://localhost:3000`
   - Check if Python is installed for the server
   - Try refreshing the page

4. **Transactions Failing**
   - Check if you have enough tokens
   - Verify the local network is running
   - Check MetaMask for transaction errors

### Getting Help

If you encounter issues:

1. Check the browser console for errors
2. Check the terminal running the local node
3. Verify all steps in the setup process
4. Make sure all dependencies are installed

## 📊 Demo Script for Teacher

### 5-Minute Demo

1. **Show the Interface** (1 min)

   - Open `http://localhost:3000`
   - Explain the modern, professional design
   - Show the different tabs and features

2. **Connect Wallet** (1 min)

   - Click "Connect Wallet"
   - Show MetaMask connection
   - Explain the local blockchain

3. **Demonstrate Voting** (2 min)

   - Go to Voting tab
   - Show existing proposals
   - Vote on a proposal
   - Show real-time results update

4. **Show Token Features** (1 min)
   - Go to Tokens tab
   - Send tokens to another address
   - Show transaction confirmation

### 10-Minute Demo

Add these steps: 5. **Create New Proposal** (2 min)

- Go to Create Proposal tab
- Create a new voting proposal
- Show it appears in the voting list

6. **Explain Technical Details** (3 min)
   - Show smart contract code
   - Explain token economics
   - Discuss blockchain benefits

## 🏆 Why This Project is Great for University

1. **Complete Solution**: Not just code, but a working application
2. **Modern Technology**: Uses current blockchain tools and practices
3. **Professional Quality**: Production-ready code and design
4. **Educational Value**: Covers multiple important concepts
5. **Easy to Demonstrate**: Visual interface makes it easy to show
6. **Well Documented**: Clear setup and usage instructions

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

Created for university blockchain assignment - demonstrating practical blockchain development skills.

---

**Ready to impress your teacher! 🚀**

This project shows you understand:

- Smart contract development
- Web3 integration
- Modern web development
- Blockchain concepts
- Full-stack development

Good luck with your presentation! 🎓
