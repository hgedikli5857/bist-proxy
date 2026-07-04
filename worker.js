export default {
  async fetch(request) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': '*',
    };
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }
    const url = new URL(request.url);
    const symbol = url.searchParams.get('symbol');
    if (!symbol) {
      return new Response(JSON.stringify({ error: 'symbol gerekli' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
    const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`;
    try {
      const response = await fetch(yahooUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'application/json',
        }
      });
      const data = await response.json();
      const meta = data?.chart?.result?.[0]?.meta;
      if (!meta) {
        return new Response(JSON.stringify({ error: 'Veri bulunamadı' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      const result = {
        symbol,
        price: meta.regularMarketPrice,
        previousClose: meta.chartPreviousClose || meta.previousClose,
        currency: meta.currency,
        exchange: meta.exchangeName,
        time: new Date().toISOString()
      };
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};
