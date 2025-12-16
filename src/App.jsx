// src/App.jsx
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { contractAddress, abi } from './contractConfig';
import './App.css';

function App() {
  const [manager, setManager] = useState('');
  const [players, setPlayers] = useState([]);
  const [balance, setBalance] = useState(''); 
  const [message, setMessage] = useState('');
  const [currentAccount, setCurrentAccount] = useState('');

  useEffect(() => {
    checkWallet();
  }, []);

  const checkWallet = async () => {
    if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
            setCurrentAccount(accounts[0]);
            await updateState();
        }
    }
  };

  const connectWallet = async () => {
    if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        setCurrentAccount(accounts[0]);
        await updateState();
    } else {
        alert("Please install MetaMask!");
    }
  };

  const updateState = async () => {
    if (!window.ethereum) return;
    try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const contract = new ethers.Contract(contractAddress, abi, provider);
        
        const managerAddress = await contract.manager();
        const playersList = await contract.getPlayers();
        const balanceWei = await provider.getBalance(contractAddress);

        setManager(managerAddress.toLowerCase());
        setPlayers(playersList);
        setBalance(ethers.formatEther(balanceWei));
    } catch (err) {
        console.error("Error fetching data:", err);
    }
  };

  const enterLottery = async () => {
    setMessage('Waiting on transaction success...');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(contractAddress, abi, signer);

      const tx = await contract.enter({ value: ethers.parseEther("0.011") }); 
      await tx.wait();
      
      setMessage('You have been entered!');
      await updateState();
    } catch (err) {
      setMessage('Transaction failed!');
      console.error(err);
    }
  };

  const pickWinner = async () => {
    setMessage('Picking a winner...');
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(contractAddress, abi, signer);

      const tx = await contract.pickWinner();
      await tx.wait();
      
      setMessage('A winner has been picked!');
      await updateState();
    } catch (err) {
      setMessage('Transaction failed! Are you the manager?');
      console.error(err);
    }
  };

  return (
    <div style={{ padding: "40px", textAlign: "center", fontFamily: "Arial, sans-serif" }}>
      <h1>🎰 Decentralized Lottery 🎰</h1>
      
      {!currentAccount ? (
        <button onClick={connectWallet} style={{ padding: "10px 20px", fontSize: "16px", cursor: "pointer" }}>
          Connect Wallet
        </button>
      ) : (
        <p>Connected: {currentAccount}</p>
      )}

      <div style={{ margin: "20px 0", padding: "20px", border: "1px solid #ccc", borderRadius: "8px" }}>
        <p>This lottery is managed by: <strong>{manager}</strong></p>
        <p>There are currently <strong>{players.length}</strong> players competing to win <strong>{balance} ETH</strong>!</p>
      </div>

      <hr />

      <h3>Want to try your luck?</h3>
      <p>Entry Cost: 0.011 ETH</p>
      <button 
        onClick={enterLottery} 
        style={{ padding: "15px 30px", background: "green", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "18px" }}>
        Enter Lottery 🎟️
      </button>

      <hr />

      {/* Only show this button if the user is the manager */}
      {currentAccount.toLowerCase() === manager && (
        <div style={{ marginTop: "20px", padding: "10px", background: "#ffebee", borderRadius: "8px" }}>
            <h4>Time to pick a winner?</h4>
            <button 
              onClick={pickWinner} 
              style={{ padding: "10px 20px", background: "red", color: "white", border: "none", borderRadius: "5px", cursor: "pointer" }}>
                Pick Winner 🏆
            </button>
        </div>
      )}

      <h2>{message}</h2>
    </div>
  );
}

export default App;