import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { 
  Play, 
  Trash2, 
  Heart,
  Loader2,
  Tv,
  Film,
  PlaySquare
} from 'lucide-react'

export function FavoritesPage() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { toast } = useToast()

  useEffect(() => {
    fetchFavorites()
  }, [])

  const fetchFavorites = async () => {
    try {
      const response = await fetch('/api/iptv/favorites', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setFavorites(data.favorites || [])
        } else {
          toast({
            title: "Hata",
            description: data.message || "Favoriler yüklenemedi",
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      toast({
        title: "Bağlantı Hatası",
        description: "Favoriler yüklenirken bir hata oluştu",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePlay = async (favorite) => {
    try {
      const response = await fetch('/api/iptv/stream-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          type: favorite.content_type === 'channel' ? 'live' : favorite.content_type,
          stream_id: favorite.content_id
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          // Player sayfasına yönlendir
          navigate('/player', { 
            state: { 
              streamUrl: data.stream_url,
              title: favorite.content_name,
              type: favorite.content_type === 'channel' ? 'live' : favorite.content_type
            } 
          })
        }
      }
    } catch (error) {
      toast({
        title: "Oynatma Hatası",
        description: "İçerik oynatılırken bir hata oluştu",
        variant: "destructive",
      })
    }
  }

  const handleRemoveFromFavorites = async (favoriteId) => {
    try {
      const response = await fetch(`/api/iptv/favorites/${favoriteId}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setFavorites(favorites.filter(fav => fav.id !== favoriteId))
          toast({
            title: "Başarılı",
            description: "Favorilerden çıkarıldı",
          })
        } else {
          toast({
            title: "Hata",
            description: data.message,
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Favorilerden çıkarılırken bir hata oluştu",
        variant: "destructive",
      })
    }
  }

  const getContentIcon = (contentType) => {
    switch (contentType) {
      case 'channel':
        return <Tv className="h-5 w-5" />
      case 'movie':
        return <Film className="h-5 w-5" />
      case 'series':
        return <PlaySquare className="h-5 w-5" />
      default:
        return <Play className="h-5 w-5" />
    }
  }

  const getContentTypeLabel = (contentType) => {
    switch (contentType) {
      case 'channel':
        return 'Kanal'
      case 'movie':
        return 'Film'
      case 'series':
        return 'Dizi'
      default:
        return 'İçerik'
    }
  }

  const getContentTypeColor = (contentType) => {
    switch (contentType) {
      case 'channel':
        return 'bg-red-600'
      case 'movie':
        return 'bg-blue-600'
      case 'series':
        return 'bg-purple-600'
      default:
        return 'bg-gray-600'
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          <span className="ml-2 text-white">Favoriler yükleniyor...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Başlık */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Favorilerim</h1>
        <p className="text-slate-400">{favorites.length} favori içerik</p>
      </div>

      {/* Favoriler Listesi */}
      {favorites.length === 0 ? (
        <div className="text-center py-12">
          <Heart className="h-16 w-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Henüz favori içerik yok</h3>
          <p className="text-slate-400 mb-6">Beğendiğiniz kanalları, filmleri ve dizileri favorilere ekleyerek buradan kolayca erişebilirsiniz</p>
          <div className="flex justify-center gap-4">
            <Button onClick={() => navigate('/channels')} className="bg-red-600 hover:bg-red-700">
              <Tv className="h-4 w-4 mr-2" />
              Kanalları İncele
            </Button>
            <Button onClick={() => navigate('/movies')} className="bg-blue-600 hover:bg-blue-700">
              <Film className="h-4 w-4 mr-2" />
              Filmleri İncele
            </Button>
            <Button onClick={() => navigate('/series')} className="bg-purple-600 hover:bg-purple-700">
              <PlaySquare className="h-4 w-4 mr-2" />
              Dizileri İncele
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((favorite) => (
            <Card key={favorite.id} className="bg-slate-800 border-slate-700 hover:bg-slate-750 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${getContentTypeColor(favorite.content_type)}`}>
                      {getContentIcon(favorite.content_type)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white truncate">{favorite.content_name}</h3>
                      <Badge variant="secondary" className="bg-slate-700 text-slate-300 text-xs mt-1">
                        {getContentTypeLabel(favorite.content_type)}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-400 mb-4">
                  Eklenme tarihi: {new Date(favorite.created_at).toLocaleDateString('tr-TR')}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => handlePlay(favorite)}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Play className="h-4 w-4 mr-1" />
                    {favorite.content_type === 'channel' ? 'İzle' : 'Oynat'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRemoveFromFavorites(favorite.id)}
                    className="border-slate-600 hover:bg-red-600 hover:border-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

