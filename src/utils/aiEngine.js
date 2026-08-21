/**
 * StoreLedger AI Smart Natural Language Query & Analytics Engine
 */

export const queryAIEngine = async (queryText, storeData, apiKey = '') => {
  const queryLower = queryText.toLowerCase().trim();
  const { products, customers, vendors, sales, purchases, expenses, metrics, storeProfile } = storeData;

  // 1. If OpenAI API Key is present, try live AI API request with context payload
  if (apiKey && apiKey.startsWith('sk-')) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: `You are StoreLedger AI, a high-precision retail AI assistant for ${storeProfile.name}.
              Current Store Context:
              - Today Sales: ₹${metrics.todaySalesTotal}
              - Total Customer Dues: ₹${metrics.totalCustomerPending}
              - Total Vendor Outstanding: ₹${metrics.totalVendorOutstanding}
              - Cash in Hand: ₹${metrics.cashInHand}
              - Bank Balance: ₹${metrics.bankBalance}
              - Net Profit: ₹${metrics.netProfitTotal}
              - Low Stock Count: ${metrics.lowStockCount}
              - Top Products: ${products.slice(0, 5).map(p => `${p.name} (Stock: ${p.currentStock})`).join(', ')}
              Answer succinctly with clear numbers, financial tips, and action items.`
            },
            { role: 'user', content: queryText }
          ]
        })
      });

      if (response.ok) {
        const result = await response.json();
        return result.choices[0].message.content;
      }
    } catch (err) {
      console.warn('OpenAI API call failed, falling back to local StoreLedger rule engine', err);
    }
  }

  // 2. High-Precision Local Heuristic NLP Engine
  if (queryLower.includes('highest pending') || queryLower.includes('customer') && queryLower.includes('pending') || queryLower.includes('highest due')) {
    const sortedCusts = [...customers].sort((a, b) => b.pendingAmount - a.pendingAmount);
    if (sortedCusts.length === 0 || sortedCusts[0].pendingAmount === 0) {
      return "🎉 Great news! None of your customers currently have any pending amounts.";
    }
    const top = sortedCusts[0];
    return `📊 **Customer Pending Analysis**:\n\n**${top.name}** has the highest pending amount of **₹${top.pendingAmount.toLocaleString()}** (Phone: ${top.phone}).\n\n💡 *Action Suggestion:* Click the WhatsApp button in Customer Ledger to send an automated payment reminder.`;
  }

  if (queryLower.includes('vendor') && (queryLower.includes('pay first') || queryLower.includes('due') || queryLower.includes('outstanding'))) {
    const sortedVendors = [...vendors].sort((a, b) => b.outstandingBalance - a.outstandingBalance);
    if (sortedVendors.length === 0 || sortedVendors[0].outstandingBalance === 0) {
      return "✅ All vendor dues are fully cleared! You have ₹0 outstanding balance.";
    }
    const top = sortedVendors[0];
    return `🚚 **Vendor Priority Analysis**:\n\nYou should prioritize paying **${top.name}** first, as you have an outstanding balance of **₹${top.outstandingBalance.toLocaleString()}** (GSTIN: ${top.gstin}).\n\n💡 *Tip:* Clearing this will maintain your supplier credit line and secure discounts.`;
  }

  if (queryLower.includes('highest profit') || queryLower.includes('most profitable product') || queryLower.includes('best margin')) {
    const sortedMargin = [...products].map(p => ({
      ...p,
      margin: p.sellingPrice - p.purchasePrice,
      marginPct: Math.round(((p.sellingPrice - p.purchasePrice) / p.purchasePrice) * 100)
    })).sort((a, b) => b.margin - a.margin);

    const top = sortedMargin[0];
    return `⭐ **Top Profit Margin Product**:\n\n**${top.name}** gives the highest net profit margin of **₹${top.margin} per unit** (${top.marginPct}% profit margin).\n- Purchase Price: ₹${top.purchasePrice}\n- Selling Price: ₹${top.sellingPrice}\n- Current Stock: ${top.currentStock} units.`;
  }

  if (queryLower.includes('today') && (queryLower.includes('summary') || queryLower.includes('business') || queryLower.includes('report'))) {
    return `📈 **Today's Store Performance Summary** (${new Date().toLocaleDateString()}):\n\n` +
      `- **Today's Sales Revenue:** ₹${metrics.todaySalesTotal.toLocaleString()}\n` +
      `- **Cash & Digital Collection:** ₹${metrics.todayCollectionTotal.toLocaleString()}\n` +
      `- **Today's Purchase Bills:** ₹${metrics.todayPurchaseTotal.toLocaleString()}\n` +
      `- **Today's Expenses:** ₹${metrics.todayExpensesTotal.toLocaleString()}\n` +
      `- **Current Cash in Hand:** ₹${metrics.cashInHand.toLocaleString()}\n` +
      `- **Current Bank Balance:** ₹${metrics.bankBalance.toLocaleString()}\n` +
      `- **Low Stock Items Alert:** ${metrics.lowStockCount} items need reordering.`;
  }

  if (queryLower.includes('total profit') || queryLower.includes('profit this month') || queryLower.includes('net profit')) {
    return `💰 **Overall Net Profit Breakdown**:\n\n` +
      `- **Total Sales Revenue:** ₹${sales.reduce((a, b) => a + b.grandTotal, 0).toLocaleString()}\n` +
      `- **Total Stock Purchase Cost:** ₹${purchases.reduce((a, b) => a + b.grandTotal, 0).toLocaleString()}\n` +
      `- **Total Operational Expenses:** ₹${expenses.reduce((a, b) => a + b.amount, 0).toLocaleString()}\n\n` +
      `🏆 **Estimated Net Profit:** **₹${metrics.netProfitTotal.toLocaleString()}**`;
  }

  if (queryLower.includes('restock') || queryLower.includes('low stock') || queryLower.includes('reorder')) {
    const lowItems = products.filter(p => p.currentStock <= p.minimumStock);
    if (lowItems.length === 0) {
      return "📦 All product inventory stock levels are healthy and above minimum thresholds!";
    }
    return `⚠️ **Restock Alert (**${lowItems.length} items low in stock**)**:\n\n` +
      lowItems.map(p => `- **${p.name}**: ${p.currentStock} ${p.unit} remaining (Min limit: ${p.minimumStock}, Supplier: ${p.supplier})`).join('\n') +
      `\n\n💡 *Action:* Generate purchase orders for these suppliers right away.`;
  }

  if (queryLower.includes('growth') || queryLower.includes('suggestion') || queryLower.includes('tips')) {
    return `🚀 **StoreLedger AI Business Growth Insights**:\n\n` +
      `1. **Upsell High-Margin Dairy & Packaged Items:** Amul Butter & Nescafe Coffee have superior margins above 20%.\n` +
      `2. **Reduce Customer Dues:** You have ₹${metrics.totalCustomerPending.toLocaleString()} tied up in customer credit. Automate WhatsApp payment reminders weekly.\n` +
      `3. **Vendor Early Payment Discounts:** Pay ${vendors[0]?.name || 'suppliers'} within 7 days to negotiate 2-3% cash discounts.\n` +
      `4. **Optimize POS Speed:** Use Barcode auto-scanner mode to decrease customer checkout queue time by 40%.`;
  }

  // Default Intelligent Fallback response
  return `🤖 **StoreLedger AI Intelligence Response**:\n\n` +
    `Based on your current store ledger, your store **${storeProfile.name}** has:\n` +
    `- Total Sales: ₹${sales.reduce((a,b)=>a+b.grandTotal, 0).toLocaleString()}\n` +
    `- Total Customers: ${customers.length} registered\n` +
    `- Total Products: ${products.length} listed in catalog\n` +
    `- Net Profit: ₹${metrics.netProfitTotal.toLocaleString()}\n\n` +
    `You can ask me specific questions like:\n` +
    `• *"Which customer has the highest pending amount?"*\n` +
    `• *"Which vendor should I pay first?"*\n` +
    `• *"Which product gives the highest profit?"*\n` +
    `• *"Show today's business summary."*\n` +
    `• *"What products should I restock?"*`;
};
