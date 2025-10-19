class ResponseTimer {
  constructor() {
    this.timers = new Map();
  }

  // Start timer untuk request
  start(requestId) {
    const startTime = process.hrtime.bigint();
    this.timers.set(requestId, {
      start: startTime,
      stages: {}
    });
    return startTime;
  }

  // Mark stage dalam request processing
  stage(requestId, stageName) {
    const timer = this.timers.get(requestId);
    if (timer) {
      timer.stages[stageName] = process.hrtime.bigint();
    }
  }

  // End timer dan return metrics
  end(requestId) {
    const timer = this.timers.get(requestId);
    if (!timer) return null;

    const endTime = process.hrtime.bigint();
    const totalTime = Number(endTime - timer.start) / 1000000; // Convert to milliseconds

    // Calculate stage durations
    const stages = {};
    let lastTime = timer.start;
    
    for (const [stageName, stageTime] of Object.entries(timer.stages)) {
      stages[stageName] = Number(stageTime - lastTime) / 1000000;
      lastTime = stageTime;
    }

    // Final stage (dari last stage ke end)
    if (Object.keys(timer.stages).length > 0) {
      const lastStageTime = Object.values(timer.stages).pop();
      stages.llm_processing = Number(endTime - lastStageTime) / 1000000;
    }

    // Cleanup
    this.timers.delete(requestId);

    return {
      total_time_ms: Math.round(totalTime * 100) / 100,
      stages: Object.fromEntries(
        Object.entries(stages).map(([key, value]) => [key, Math.round(value * 100) / 100])
      ),
      timestamp: new Date().toISOString()
    };
  }

  // Get current active timers count
  getActiveCount() {
    return this.timers.size;
  }

  // Clean up old timers (safety mechanism)
  cleanup(maxAge = 300000) { // 5 minutes default
    const now = process.hrtime.bigint();
    const maxAgeNs = BigInt(maxAge * 1000000); // Convert to nanoseconds

    for (const [requestId, timer] of this.timers.entries()) {
      if (now - timer.start > maxAgeNs) {
        this.timers.delete(requestId);
        console.log(`[TIMER] Cleaned up stale timer for request: ${requestId}`);
      }
    }
  }
}

module.exports = new ResponseTimer();