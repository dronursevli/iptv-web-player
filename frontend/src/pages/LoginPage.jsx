import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Tv, Wifi } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function LoginPage({ onLogin }) {
  const [formData, setFormData] = useState({
    host: '',
    username: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { toast } = useToast()

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/iptv/test-connection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          host: formData.host,
          username: formData.username,
          password: formData.password
        })
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Bağlantı Başarılı",
          description: "IPTV servisine başarıyla bağlandınız.",
        })
        onLogin()
      } else {
        setError(data.message || 'Bağlantı başarısız')
      }
    } catch (error) {
      setError('Bağlantı hatası: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo ve Başlık */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
            <Tv className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">IPTV Web Player</h1>
          <p className="text-slate-400">Xtream Codes API ile uyumlu web tabanlı IPTV oynatıcısı</p>
        </div>

        {/* Giriş Formu */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Wifi className="h-5 w-5" />
              IPTV Bağlantısı
            </CardTitle>
            <CardDescription className="text-slate-400">
              IPTV servis sağlayıcınızın bilgilerini girin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="host" className="text-white">Host Adresi</Label>
                <Input
                  id="host"
                  name="host"
                  type="url"
                  placeholder="http://example.com:8080"
                  value={formData.host}
                  onChange={handleInputChange}
                  required
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                />
                <p className="text-xs text-slate-500">Port numarasını host adresine dahil edin (örn: http://example.com:8080)</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username" className="text-white">Kullanıcı Adı</Label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="kullanici_adi"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white">Şifre</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                />
              </div>

              {error && (
                <Alert className="bg-red-900/50 border-red-700">
                  <AlertDescription className="text-red-200">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Bağlanıyor...
                  </>
                ) : (
                  'Bağlan'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Bilgi Notu */}
        <div className="text-center text-sm text-slate-400">
          <p>Bu uygulama Xtream Codes API ile uyumludur.</p>
          <p>IPTV servis sağlayıcınızdan aldığınız bilgileri girin.</p>
          <p className="mt-2 text-slate-500">
            <strong>Örnek host formatları:</strong><br />
            http://example.com:8080<br />
            https://iptv.example.com:25461
          </p>
        </div>
      </div>
    </div>
  )
}

