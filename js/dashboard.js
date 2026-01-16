checkAuth();
function loadDashboardData() {
    const items = getItems();
    const movements = getStockMovements();
    
    const totalItems = items.length;
    const incomingStock = movements.filter(m => m.action === 'add').reduce((sum, m) => sum + parseInt(m.quantity), 0);
    const outgoingStock = movements.filter(m => m.action === 'reduce').reduce((sum, m) => sum + parseInt(m.quantity), 0);
    const lowStock = items.filter(item => parseInt(item.quantity) < 5).length;
    
    document.getElementById('totalItems').textContent = totalItems;
    document.getElementById('incomingStock').textContent = incomingStock;
    document.getElementById('outgoingStock').textContent = outgoingStock;
    document.getElementById('lowStock').textContent = lowStock;
  
    loadRecentMovements();
    
    drawStockChart();
}

function loadRecentMovements() {
    const movements = getStockMovements();
    const tbody = document.getElementById('recentMovements');
    
    if (movements.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No recent movements</td></tr>';
        return;
    }
    
    const recentMovements = movements.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
    
    tbody.innerHTML = recentMovements.map(movement => `
        <tr>
            <td>${formatDate(movement.date)}</td>
            <td>${movement.itemName}</td>
            <td>
                <span style="color: ${movement.action === 'add' ? '#10B981' : '#EF4444'}; font-weight: 600;">
                    ${movement.action === 'add' ? '📥 Added' : '📤 Reduced'}
                </span>
            </td>
            <td>${movement.quantity}</td>
        </tr>
    `).join('');
}

function drawStockChart() {
    const canvas = document.getElementById('stockChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const items = getItems();
    
    if (items.length === 0) {
        ctx.font = '16px Arial';
        ctx.fillStyle = '#64748B';
        ctx.textAlign = 'center';
        ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
        return;
    }
 
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;
    
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    const topItems = items.sort((a, b) => parseInt(b.quantity) - parseInt(a.quantity)).slice(0, 10);
    const maxQuantity = Math.max(...topItems.map(item => parseInt(item.quantity)));
 
    ctx.clearRect(0, 0, width, height);
    
 
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();
   
    const barWidth = chartWidth / topItems.length - 10;
    
    topItems.forEach((item, index) => {
        const barHeight = (parseInt(item.quantity) / maxQuantity) * chartHeight;
        const x = padding + (index * (barWidth + 10));
        const y = height - padding - barHeight;
        
       
        ctx.fillStyle = parseInt(item.quantity) < 5 ? '#F59E0B' : '#3B82F6';
        ctx.fillRect(x, y, barWidth, barHeight);
      
        ctx.fillStyle = '#1E293B';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(item.quantity, x + barWidth / 2, y - 5);
       
        ctx.save();
        ctx.translate(x + barWidth / 2, height - padding + 15);
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = '#64748B';
        ctx.font = '10px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(item.name.substring(0, 15), 0, 0);
        ctx.restore();
    });
  
    ctx.fillStyle = '#1E3A8A';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Stock Levels by Item', width / 2, 20);
}

document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
 
    setInterval(loadDashboardData, 30000);
});