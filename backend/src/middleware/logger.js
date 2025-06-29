module.exports = (req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl} - IP: ${req.ip || req.connection.remoteAddress}`);
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusColor = res.statusCode >= 400 ? 'ERROR' : res.statusCode >= 300 ? 'WARN' : 'OK';
    
    console.log(
      `[${new Date().toISOString()}] ${statusColor} ${req.method} ${req.originalUrl} - Status: ${res.statusCode} - ${duration}ms - Size: ${res.get('content-length') || 0}b - User-Agent: ${req.get('user-agent')?.substring(0, 50) || 'Unknown'}`
    );
  });

  next();
};