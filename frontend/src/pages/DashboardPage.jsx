import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Tv, 
  Film, 
  PlaySquare, 
  Heart, 
  TrendingUp,
  Clock,
  Star,
  Play
} from 'lucide-react'

export function DashboardPage() {
  const [stats, setStats] = useState({
    channels: 0,
    movies: 0,
    series: 0,
    favorites: 0
  })
  const [recentContent, setRecentContent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Favoriler sayısını al
        const favResponse = await fetch('/api/iptv/favorites', {
          credentials: 'include'
        })
        if (favResponse.ok) {
          const favData = await favResponse.json()
          setStats(prev => ({ ...prev, favorites: favData.favorites?.length || 0 }))
        }

        // Kanalları al (sayı için)
        const channelsResponse = await fetch('/api/iptv/channels', {
          credentials: 'include'
        })
        if (channelsResponse.ok) {
          const channelsData = await channelsResponse.json()
          setStats(prev => ({ ...prev, channels: channelsData.channels?.length || 0 }))
        }

        // Filmleri al (sayı için)
        const moviesResponse = await fetch('/api/iptv/movies', {
          credentials: 'include'
        })
        if (moviesResponse.ok) {
          const moviesData = await moviesResponse.json()
          setStats(prev => ({ ...prev, movies: moviesData.movies?.length || 0 }))
        }

        // Dizileri al (sayı için)
        const seriesResponse = await fetch('/api/iptv/series', {
          credentials: 'include'
        })
        if (seriesResponse.ok) {
          const seriesData = await seriesResponse.json()
          setStats(prev => ({ ...prev, series: seriesData.series?.length || 0 }))
        }

      } catch (error) {
        console.error('Dashboard verileri alınamadı:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const quickActions = [
    {
      title: 'Canlı TV İzle',
      description: 'Favori kanallarınızı izleyin',
      icon: Tv,
      href: '/channels',
      color: 'from-red-500 to-pink-500'
    },
    {
      title: 'Film İzle',
      description: 'Geniş film koleksiyonunu keşfedin',
      icon: Film,
      href: '/movies',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'Dizi İzle',
      description: 'Popüler dizileri takip edin',
      icon: PlaySquare,
      href: '/series',
      color: 'from-purple-500 to-indigo-500'
    },
    {
      title: 'Favorilerim',
      description: 'Beğendiğiniz içeriklere hızlı erişim',
      icon: Heart,
      href: '/favorites',
      color: 'from-green-500 to-emerald-500'
    }
  ]

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-700 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-slate-700 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Başlık */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Ana Sayfa</h1>
        <p className="text-slate-400">IPTV içeriklerinize hoş geldiniz</p>
      </div>

      {/* İstatistikler */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Toplam Kanal</CardTitle>
            <Tv className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.channels}</div>
            <p className="text-xs text-slate-400">Canlı TV kanalları</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Toplam Film</CardTitle>
            <Film className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.movies}</div>
            <p className="text-xs text-slate-400">VOD içerikleri</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Toplam Dizi</CardTitle>
            <PlaySquare className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.series}</div>
            <p className="text-xs text-slate-400">Dizi koleksiyonu</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Favoriler</CardTitle>
            <Heart className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.favorites}</div>
            <p className="text-xs text-slate-400">Beğenilen içerikler</p>
          </CardContent>
        </Card>
      </div>

      {/* Hızlı Erişim */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Hızlı Erişim</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action) => (
            <Link key={action.title} to={action.href}>
              <Card className="bg-slate-800 border-slate-700 hover:bg-slate-750 transition-colors cursor-pointer group">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="text-white">{action.title}</CardTitle>
                  <CardDescription className="text-slate-400">
                    {action.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Özellikler */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Özellikler</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-blue-500 mb-2" />
              <CardTitle className="text-white">Yüksek Kalite</CardTitle>
              <CardDescription className="text-slate-400">
                HD ve 4K kalitesinde içerik akışı
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <Clock className="h-8 w-8 text-green-500 mb-2" />
              <CardTitle className="text-white">7/24 Erişim</CardTitle>
              <CardDescription className="text-slate-400">
                İstediğiniz zaman, istediğiniz yerden izleyin
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <Star className="h-8 w-8 text-yellow-500 mb-2" />
              <CardTitle className="text-white">Favori Sistemi</CardTitle>
              <CardDescription className="text-slate-400">
                Beğendiğiniz içerikleri favorilere ekleyin
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  )
}

