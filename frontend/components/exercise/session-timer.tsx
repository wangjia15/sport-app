'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import type { WorkoutTimer, RestTimer } from '@/types/exercise'

interface SessionTimerProps {
  sessionTimer: WorkoutTimer
  restTimer: RestTimer
  onStartTimer: () => void
  onPauseTimer: () => void
  onResetTimer: () => void
  onStopRestTimer: () => void
  showRestTimer?: boolean
  className?: string
}

export function SessionTimer({
  sessionTimer,
  restTimer,
  onStartTimer,
  onPauseTimer,
  onResetTimer,
  onStopRestTimer,
  showRestTimer = true,
  className = ''
}: SessionTimerProps) {
  const [currentTime, setCurrentTime] = useState(Date.now())
  const [restTimeRemaining, setRestTimeRemaining] = useState(restTimer.remaining)

  // Update current time every second for live timer display
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Handle rest timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout

    if (restTimer.isRunning && restTimeRemaining > 0) {
      interval = setInterval(() => {
        setRestTimeRemaining((prev) => {
          if (prev <= 1) {
            onStopRestTimer()
            // Optional: Play sound or show notification
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('Rest Complete!', {
                body: `Time to start next set`,
                icon: '/favicon.ico'
              })
            }
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [restTimer.isRunning, restTimeRemaining, onStopRestTimer])

  // Update rest timer when restTimer prop changes
  useEffect(() => {
    setRestTimeRemaining(restTimer.remaining)
  }, [restTimer.remaining, restTimer.isRunning])

  // Calculate elapsed session time
  const calculateElapsedTime = useCallback(() => {
    if (!sessionTimer.startTime) return Math.floor(sessionTimer.elapsedTime / 1000)

    if (sessionTimer.isRunning) {
      return Math.floor((currentTime - sessionTimer.startTime) / 1000)
    }

    return Math.floor(sessionTimer.elapsedTime / 1000)
  }, [sessionTimer, currentTime])

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const formatRestTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const elapsedSeconds = calculateElapsedTime()

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }

  useEffect(() => {
    requestNotificationPermission()
  }, [])

  return (
    <div className={`bg-white border rounded-lg shadow-sm ${className}`}>
      {/* Session Timer */}
      <div className="p-4 border-b">
        <div className="text-center">
          <h3 className="text-sm font-medium text-gray-700 mb-1">Session Timer</h3>
          <div className="text-2xl font-mono font-bold text-gray-900 mb-3">
            {formatTime(elapsedSeconds)}
          </div>

          <div className="flex justify-center gap-2">
            {!sessionTimer.isRunning ? (
              <Button
                onClick={onStartTimer}
                size="sm"
                className="bg-green-600 hover:bg-green-700"
              >
                ▶️ Start
              </Button>
            ) : (
              <Button
                onClick={onPauseTimer}
                size="sm"
                variant="outline"
              >
                ⏸️ Pause
              </Button>
            )}

            <Button
              onClick={onResetTimer}
              size="sm"
              variant="outline"
            >
              🔄 Reset
            </Button>
          </div>

          {/* Status Indicator */}
          <div className="mt-2">
            {sessionTimer.isRunning && (
              <div className="flex items-center justify-center gap-2 text-green-600">
                <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                <span className="text-xs">Active</span>
              </div>
            )}
            {!sessionTimer.isRunning && sessionTimer.elapsedTime > 0 && (
              <div className="flex items-center justify-center gap-2 text-orange-600">
                <div className="w-2 h-2 bg-orange-600 rounded-full"></div>
                <span className="text-xs">Paused</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rest Timer */}
      {showRestTimer && (
        <div className="p-4">
          <div className="text-center">
            <h3 className="text-sm font-medium text-gray-700 mb-1">Rest Timer</h3>

            {restTimer.isRunning ? (
              <>
                <div className="text-xl font-mono font-bold text-orange-600 mb-2">
                  {formatRestTime(restTimeRemaining)}
                </div>
                <p className="text-xs text-gray-600 mb-3">
                  Rest Timer Active
                </p>

                <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                  <div
                    className="bg-orange-500 h-2 rounded-full transition-all duration-1000 ease-linear"
                    style={{
                      width: `${((restTimer.duration - restTimeRemaining) / restTimer.duration) * 100}%`
                    }}
                  ></div>
                </div>

                <Button
                  onClick={onStopRestTimer}
                  size="sm"
                  variant="outline"
                  className="text-orange-600"
                >
                  Skip Rest
                </Button>
              </>
            ) : (
              <div className="py-4">
                <div className="text-lg font-mono text-gray-400 mb-2">--:--</div>
                <p className="text-xs text-gray-500">No active rest timer</p>
              </div>
            )}

            {/* Rest Timer Status */}
            {restTimer.isRunning && (
              <div className="mt-2">
                <div className="flex items-center justify-center gap-2 text-orange-600">
                  <div className="w-2 h-2 bg-orange-600 rounded-full animate-pulse"></div>
                  <span className="text-xs">Resting</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="px-4 pb-4">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-xs text-gray-500">Started</div>
            <div className="text-sm font-medium">
              {sessionTimer.startTime
                ? new Date(sessionTimer.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '--:--'
              }
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Status</div>
            <div className="text-sm font-medium">
              {sessionTimer.isRunning
                ? 'Active'
                : sessionTimer.elapsedTime > 0
                  ? 'Paused'
                  : 'Stopped'
              }
            </div>
          </div>
        </div>
      </div>

      {/* Timer Controls Help */}
      <div className="px-4 pb-4 border-t">
        <details>
          <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700">
            Timer Help
          </summary>
          <div className="text-xs text-gray-600 mt-2 space-y-1">
            <p>• Session timer tracks your total workout time</p>
            <p>• Rest timer automatically starts between sets</p>
            <p>• Use pause to take breaks without stopping the session</p>
            <p>• Reset clears the timer and starts over</p>
          </div>
        </details>
      </div>
    </div>
  )
}

// Standalone Rest Timer Component
interface RestTimerProps {
  duration: number
  onComplete: () => void
  onSkip: () => void
  setNumber?: number
  autoStart?: boolean
}

export function RestTimer({ duration, onComplete, onSkip, setNumber, autoStart = true }: RestTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(duration)
  const [isActive, setIsActive] = useState(autoStart)

  useEffect(() => {
    let interval: NodeJS.Timeout

    if (isActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            onComplete()
            setIsActive(false)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, timeRemaining, onComplete])

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const handleSkip = () => {
    setIsActive(false)
    onSkip()
  }

  const toggleTimer = () => {
    setIsActive(!isActive)
  }

  const resetTimer = () => {
    setTimeRemaining(duration)
    setIsActive(false)
  }

  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
      <div className="text-center">
        <h3 className="text-sm font-medium text-orange-800 mb-2">
          Rest Timer {setNumber && `- Set ${setNumber}`}
        </h3>

        <div className="text-3xl font-mono font-bold text-orange-700 mb-3">
          {formatTime(timeRemaining)}
        </div>

        <div className="w-full bg-orange-200 rounded-full h-3 mb-4">
          <div
            className="bg-orange-500 h-3 rounded-full transition-all duration-1000 ease-linear"
            style={{
              width: `${((duration - timeRemaining) / duration) * 100}%`
            }}
          ></div>
        </div>

        <div className="flex justify-center gap-2">
          <Button
            onClick={toggleTimer}
            size="sm"
            variant={isActive ? "outline" : "default"}
          >
            {isActive ? '⏸️ Pause' : '▶️ Start'}
          </Button>
          <Button
            onClick={resetTimer}
            size="sm"
            variant="outline"
          >
            🔄 Reset
          </Button>
          <Button
            onClick={handleSkip}
            size="sm"
            variant="outline"
            className="text-orange-600"
          >
            Skip Rest
          </Button>
        </div>

        {timeRemaining === 0 && (
          <div className="mt-3 text-green-600 font-medium">
            🎉 Rest complete! Ready for next set
          </div>
        )}
      </div>
    </div>
  )
}