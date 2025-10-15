// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./UniversityToken.sol";

/**
 * @title VotingSystem
 * @dev A simple voting system that uses token balance for voting power
 * @author Your Name
 */
contract VotingSystem {
    UniversityToken public token;
    address public owner;
    
    struct Proposal {
        uint256 id;
        string title;
        string description;
        uint256 yesVotes;
        uint256 noVotes;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        bool isExecuted;
        address creator;
    }
    
    struct Vote {
        bool hasVoted;
        bool vote; // true for yes, false for no
        uint256 votingPower;
    }
    
    mapping(uint256 => Proposal) public proposals;
    mapping(uint256 => mapping(address => Vote)) public votes;
    mapping(address => bool) public hasVotedOnProposal;
    
    uint256 public proposalCount;
    uint256 public constant VOTING_DURATION = 7 days;
    
    event ProposalCreated(uint256 indexed proposalId, string title, address creator);
    event VoteCast(uint256 indexed proposalId, address voter, bool vote, uint256 votingPower);
    event ProposalExecuted(uint256 indexed proposalId, bool result);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }
    
    modifier proposalExists(uint256 _proposalId) {
        require(_proposalId < proposalCount, "Proposal does not exist");
        _;
    }
    
    modifier canVote(uint256 _proposalId) {
        Proposal storage proposal = proposals[_proposalId];
        require(proposal.isActive, "Proposal is not active");
        require(block.timestamp >= proposal.startTime, "Voting has not started");
        require(block.timestamp <= proposal.endTime, "Voting has ended");
        require(!votes[_proposalId][msg.sender].hasVoted, "Already voted on this proposal");
        require(token.balanceOf(msg.sender) > 0, "No tokens to vote with");
        _;
    }
    
    constructor(address _tokenAddress) {
        token = UniversityToken(_tokenAddress);
        owner = msg.sender;
    }
    
    /**
     * @dev Create a new voting proposal
     * @param _title Title of the proposal
     * @param _description Description of the proposal
     */
    function createProposal(string memory _title, string memory _description) public {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_description).length > 0, "Description cannot be empty");
        
        uint256 proposalId = proposalCount;
        proposals[proposalId] = Proposal({
            id: proposalId,
            title: _title,
            description: _description,
            yesVotes: 0,
            noVotes: 0,
            startTime: block.timestamp,
            endTime: block.timestamp + VOTING_DURATION,
            isActive: true,
            isExecuted: false,
            creator: msg.sender
        });
        
        proposalCount++;
        emit ProposalCreated(proposalId, _title, msg.sender);
    }
    
    /**
     * @dev Vote on a proposal
     * @param _proposalId ID of the proposal to vote on
     * @param _vote true for yes, false for no
     */
    function vote(uint256 _proposalId, bool _vote) public proposalExists(_proposalId) canVote(_proposalId) {
        uint256 votingPower = token.balanceOf(msg.sender);
        
        votes[_proposalId][msg.sender] = Vote({
            hasVoted: true,
            vote: _vote,
            votingPower: votingPower
        });
        
        if (_vote) {
            proposals[_proposalId].yesVotes += votingPower;
        } else {
            proposals[_proposalId].noVotes += votingPower;
        }
        
        emit VoteCast(_proposalId, msg.sender, _vote, votingPower);
    }
    
    /**
     * @dev Execute a proposal after voting ends
     * @param _proposalId ID of the proposal to execute
     */
    function executeProposal(uint256 _proposalId) public proposalExists(_proposalId) {
        Proposal storage proposal = proposals[_proposalId];
        require(block.timestamp > proposal.endTime, "Voting period has not ended");
        require(!proposal.isExecuted, "Proposal already executed");
        require(proposal.isActive, "Proposal is not active");
        
        proposal.isActive = false;
        proposal.isExecuted = true;
        
        bool result = proposal.yesVotes > proposal.noVotes;
        emit ProposalExecuted(_proposalId, result);
    }
    
    /**
     * @dev Get proposal details
     * @param _proposalId ID of the proposal
     * @return id The proposal ID
     * @return title The proposal title
     * @return description The proposal description
     * @return yesVotes Number of yes votes
     * @return noVotes Number of no votes
     * @return startTime Voting start time
     * @return endTime Voting end time
     * @return isActive Whether the proposal is active
     * @return isExecuted Whether the proposal is executed
     * @return creator Address of the proposal creator
     */
    function getProposal(uint256 _proposalId) public view proposalExists(_proposalId) returns (
        uint256 id,
        string memory title,
        string memory description,
        uint256 yesVotes,
        uint256 noVotes,
        uint256 startTime,
        uint256 endTime,
        bool isActive,
        bool isExecuted,
        address creator
    ) {
        Proposal storage proposal = proposals[_proposalId];
        return (
            proposal.id,
            proposal.title,
            proposal.description,
            proposal.yesVotes,
            proposal.noVotes,
            proposal.startTime,
            proposal.endTime,
            proposal.isActive,
            proposal.isExecuted,
            proposal.creator
        );
    }
    
    /**
     * @dev Get total number of proposals
     * @return Number of proposals created
     */
    function getProposalCount() public view returns (uint256) {
        return proposalCount;
    }
    
    /**
     * @dev Check if an address has voted on a proposal
     * @param _proposalId ID of the proposal
     * @param _voter Address to check
     * @return Whether the address has voted
     */
    function hasVoted(uint256 _proposalId, address _voter) public view returns (bool) {
        return votes[_proposalId][_voter].hasVoted;
    }
    
    /**
     * @dev Get voting power of an address
     * @param _address Address to check
     * @return Voting power (token balance)
     */
    function getVotingPower(address _address) public view returns (uint256) {
        return token.balanceOf(_address);
    }
}
