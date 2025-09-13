import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <div className="text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Sport App
          </h1>
          <p className="mb-8 text-lg text-gray-600">
            Track your fitness journey with comprehensive health and exercise monitoring
          </p>

          <div className="flex gap-4 justify-center">
            <Button asChild>
              <Link href="/auth/register">Get Started</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/auth/login">Sign In</Link>
            </Button>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-primary rounded-lg flex items-center justify-center mb-4">
                <span className="text-primary-foreground font-semibold">📊</span>
              </div>
              <h3 className="text-lg font-semibold">Track Progress</h3>
              <p className="text-gray-600">Monitor your fitness journey with detailed analytics</p>
            </div>

            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-primary rounded-lg flex items-center justify-center mb-4">
                <span className="text-primary-foreground font-semibold">🏃</span>
              </div>
              <h3 className="text-lg font-semibold">Exercise Tracking</h3>
              <p className="text-gray-600">Log workouts and track performance over time</p>
            </div>

            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-primary rounded-lg flex items-center justify-center mb-4">
                <span className="text-primary-foreground font-semibold">❤️</span>
              </div>
              <h3 className="text-lg font-semibold">Health Metrics</h3>
              <p className="text-gray-600">Monitor vital health indicators and trends</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}