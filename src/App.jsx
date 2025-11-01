import { useState } from 'react'
import './App.css'

function App() {
  // State for the three input fields
  const [field1, setField1] = useState('')
  const [field2, setField2] = useState('')
  const [field3, setField3] = useState('')
  
  // State for trade direction
  const [tradeDirection, setTradeDirection] = useState('long')
  
  // State for the two results text boxes
  const [results1, setResults1] = useState('')
  const [results2, setResults2] = useState('')

  // Function to handle adding data to results
  const handleAddData = () => {
    const timestamp = new Date().toLocaleString()
    
    // Parse input values
    const entryPrice = parseFloat(field1)
    const exitPrice = parseFloat(field2)
    const atr = parseFloat(field3)
    
    // Validate inputs
    if (isNaN(entryPrice) || isNaN(exitPrice) || isNaN(atr)) {
      const newEntry = `[${timestamp}] Entry Price: ${field1}, Exit Price: ${field2}, ATR: ${field3} - ERROR: Invalid numbers\n`
      setResults1(prev => prev + newEntry)
      return
    }
    
    // Calculate key levels based on trade direction
    let stopLoss, takeProfit
    
    if (tradeDirection === 'long') {
      stopLoss = entryPrice - (1.5 * atr) // Stop loss below entry for long
      takeProfit = entryPrice + (1.0 * atr) // Take profit above entry for long
    } else {
      stopLoss = entryPrice + (1.5 * atr) // Stop loss above entry for short
      takeProfit = entryPrice - (1.0 * atr) // Take profit below entry for short
    }
    
    let trade1Profit = 0 // Trade 1: 1% risk, has take profit
    let trade2Profit = 0 // Trade 2: 1% risk, no take profit
    let totalProfit = 0
    
    // Calculate profits based on exit price and trade direction
    if (tradeDirection === 'long') {
      if (exitPrice <= stopLoss) {
        // Both trades hit stop loss - lose 2% total
        trade1Profit = -1.0
        trade2Profit = -1.0
        totalProfit = -2.0
      } else if (exitPrice >= takeProfit) {
        // Trade 1 hits take profit at 0.67% gain (1 ATR = 1%/1.5 = 0.67%)
        trade1Profit = (1.0 / 1.5) // 0.67%
        
        // Trade 2 continues to exit price - calculate profit/loss
        const priceDiff = exitPrice - entryPrice
        const atrMultiple = priceDiff / atr
        trade2Profit = (atrMultiple / 1.5) * 1.0 // Convert ATR to percentage
        
        totalProfit = trade1Profit + trade2Profit
      } else {
        // Exit price is between stop loss and take profit
        const priceDiff = exitPrice - entryPrice
        const atrMultiple = priceDiff / atr
        
        // Since stop loss is 1.5 ATR and represents -1% each
        trade1Profit = (atrMultiple / 1.5) * 1.0
        trade2Profit = (atrMultiple / 1.5) * 1.0
        
        totalProfit = trade1Profit + trade2Profit
      }
    } else {
      // Short trade logic
      if (exitPrice >= stopLoss) {
        // Both trades hit stop loss - lose 2% total
        trade1Profit = -1.0
        trade2Profit = -1.0
        totalProfit = -2.0
      } else if (exitPrice <= takeProfit) {
        // Trade 1 hits take profit at 0.67% gain (1 ATR = 1%/1.5 = 0.67%)
        trade1Profit = (1.0 / 1.5) // 0.67%
        
        // Trade 2 continues to exit price - calculate profit/loss
        const priceDiff = entryPrice - exitPrice // Reversed for short
        const atrMultiple = priceDiff / atr
        trade2Profit = (atrMultiple / 1.5) * 1.0 // Convert ATR to percentage
        
        totalProfit = trade1Profit + trade2Profit
      } else {
        // Exit price is between stop loss and take profit
        const priceDiff = entryPrice - exitPrice // Reversed for short
        const atrMultiple = priceDiff / atr
        
        // Since stop loss is 1.5 ATR and represents -1% each
        trade1Profit = (atrMultiple / 1.5) * 1.0
        trade2Profit = (atrMultiple / 1.5) * 1.0
        
        totalProfit = trade1Profit + trade2Profit
      }
    }
    
    // Format results
    const spacing = tradeDirection === 'long' ? ' ' : ''
    const newEntry = `${tradeDirection.toUpperCase()} ${spacing} E:${entryPrice}  Ex:${exitPrice}  ATR:${atr}  T1:${trade1Profit >= 0 ? '+' : ''}${trade1Profit.toFixed(2)}%  T2:${trade2Profit >= 0 ? '+' : ''}${trade2Profit.toFixed(2)}%  Total:${totalProfit >= 0 ? '+' : ''}${totalProfit.toFixed(2)}%
`
    
    setResults1(prev => prev + newEntry)
  }

  // Function to calculate sum of all Total values
  const handleCalculateSum = () => {
    if (!results1.trim()) {
      return // No results to calculate
    }

    // Parse all lines from results
    const lines = results1.trim().split('\n')
    let totalSum = 0
    let validTrades = 0

    lines.forEach(line => {
      // Look for "Total:" followed by a percentage
      const totalMatch = line.match(/Total:([+-]?\d+\.?\d*)%/)
      if (totalMatch) {
        const totalValue = parseFloat(totalMatch[1])
        if (!isNaN(totalValue)) {
          totalSum += totalValue
          validTrades++
        }
      }
    })

    if (validTrades > 0) {
      const sumEntry = `Total: ${totalSum >= 0 ? '+' : ''}${totalSum.toFixed(2)}%`
      setResults2(prev => {
        // Add to configurations, with a newline if there's existing content
        return prev ? prev + '\n' + sumEntry : sumEntry
      })
    }
  }

  // Function to export data to text file (merges both text boxes)
  const handleExportData = () => {
    const combinedContent = results1.trim() + '\n' + results2.trim()
    
    if (!combinedContent.trim()) {
      alert('No data to export!')
      return
    }

    // Get filename from first line of additional notes, or use default
    let filename = `calculator-results-${new Date().toISOString().split('T')[0]}.txt`
    
    if (results2.trim()) {
      const firstLine = results2.trim().split('\n')[0].trim()
      if (firstLine) {
        // Clean the filename by removing invalid characters
        const cleanFilename = firstLine
          .replace(/[<>:"/\\|?*]/g, '') // Remove invalid filename characters
          .replace(/\s+/g, '-') // Replace spaces with hyphens
          .substring(0, 50) // Limit length
        
        if (cleanFilename) {
          filename = `${cleanFilename}.txt`
        }
      }
    }

    const element = document.createElement('a')
    const file = new Blob([combinedContent], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = filename
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="app-container">
      <div className="main-content">
        <div className="input-section">
          <div className="input-group">
            <label>Trade Direction:</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="tradeDirection"
                  value="long"
                  checked={tradeDirection === 'long'}
                  onChange={(e) => setTradeDirection(e.target.value)}
                />
                LONG
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="tradeDirection"
                  value="short"
                  checked={tradeDirection === 'short'}
                  onChange={(e) => setTradeDirection(e.target.value)}
                />
                SHORT
              </label>
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="field1">Entry Price:</label>
            <input
              type="text"
              id="field1"
              value={field1}
              onChange={(e) => setField1(e.target.value)}
              placeholder="Enter entry price"
            />
          </div>

          <div className="input-group">
            <label htmlFor="field2">Exit Price:</label>
            <input
              type="text"
              id="field2"
              value={field2}
              onChange={(e) => setField2(e.target.value)}
              placeholder="Enter exit price"
            />
          </div>

          <div className="input-group">
            <label htmlFor="field3">ATR:</label>
            <input
              type="text"
              id="field3"
              value={field3}
              onChange={(e) => setField3(e.target.value)}
              placeholder="Enter ATR value"
            />
          </div>

          <button 
            className="add-button"
            onClick={handleAddData}
          >
            Add Data
          </button>

          <button 
            className="add-button"
            onClick={handleCalculateSum}
          >
            Calculate Sum
          </button>
        </div>

        <div className="results-section">
          <div className="textbox-group">
            <h3>Configurations:</h3>
            <textarea
              className="results-textbox"
              value={results2}
              onChange={(e) => setResults2(e.target.value)}
              placeholder="Add your configurations here..."
              rows={5}
            />
          </div>

          <div className="textbox-group">
            <h3>Results:</h3>
            <textarea
              className="results-textbox"
              value={results1}
              onChange={(e) => setResults1(e.target.value)}
              placeholder="Results will appear here..."
              rows={23}
            />
          </div>
          
          <button 
            className="export-button"
            onClick={handleExportData}
            disabled={!results1.trim() && !results2.trim()}
          >
            Export to File
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
