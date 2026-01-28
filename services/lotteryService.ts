import { LotteryDraw } from '../types';

export const fetchLotteryHistory = async (): Promise<LotteryDraw[]> => {
  try {
    // Fetch from our local Next.js API route
    const response = await fetch('/api/lottery');
    
    if (!response.ok) {
      throw new Error(`Network response was not ok: ${response.status}`);
    }
    
    // Decode GBK in the browser where TextDecoder supports it natively
    const buffer = await response.arrayBuffer();
    const decoder = new TextDecoder('gbk');
    const htmlContent = decoder.decode(buffer);

    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    const tbody = doc.getElementById('tdata');

    if (!tbody) {
      // Sometimes the table might be missing if source changes structure or returns partial data
      throw new Error('Could not parse lottery data table (tdata not found)');
    }

    const rows = Array.from(tbody.querySelectorAll('tr'));
    const history: LotteryDraw[] = [];

    // Format matches 500.com structure
    rows.forEach((row) => {
      const cells = row.querySelectorAll('td');
      // The table structure usually has many columns. 
      // 0: Issue, 1-6: Red, 7: Blue
      if (cells.length < 8) return;

      // Ensure we are reading valid numbers
      const issue = cells[0].textContent?.trim() || '';
      const red1 = parseInt(cells[1].textContent || '0', 10);
      const red2 = parseInt(cells[2].textContent || '0', 10);
      const red3 = parseInt(cells[3].textContent || '0', 10);
      const red4 = parseInt(cells[4].textContent || '0', 10);
      const red5 = parseInt(cells[5].textContent || '0', 10);
      const red6 = parseInt(cells[6].textContent || '0', 10);
      const blue = parseInt(cells[7].textContent || '0', 10);

      if (issue && red1 && blue) {
        history.push({
          issue,
          date: '', 
          red: [red1, red2, red3, red4, red5, red6],
          blue,
        });
      }
    });

    return history;
  } catch (error) {
    console.error('Failed to fetch lottery history:', error);
    throw new Error('无法获取历史数据，请检查网络或稍后再试。');
  }
};