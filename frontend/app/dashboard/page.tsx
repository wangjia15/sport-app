import { ProtectedRoute } from '@/components/auth/protected-route'

function DashboardContent() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to Sport App Dashboard
            </h1>
            <p className="text-gray-600 mb-6">
              Your fitness journey starts here. Track your workouts, monitor your health metrics, and achieve your goals.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Exercise Tracking</h3>
                <p className="text-gray-600">Log and track your workouts with GPS support</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Health Metrics</h3>
                <p className="text-gray-600">Monitor your vital health indicators</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Progress Analytics</h3>
                <p className="text-gray-600">Visualize your fitness progress over time</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}

export const metadata = {
  title: 'Dashboard - Sport App',
  description: 'Your fitness tracking dashboard',
}