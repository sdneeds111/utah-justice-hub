import Link from "next/link"
import { Scale, Mail, Phone, MapPin, Facebook, Twitter, Linkedin } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Scale className="h-8 w-8 text-blue-400" />
              <span className="text-xl font-bold">Utah Justice Hub</span>
            </div>
            <p className="text-gray-300 text-sm">
              Empowering Utah residents with accessible legal resources, forms, and AI-powered assistance for navigating
              the legal system.
            </p>
            <div className="flex space-x-4">
              <Facebook className="h-5 w-5 text-gray-400 hover:text-blue-400 cursor-pointer" />
              <Twitter className="h-5 w-5 text-gray-400 hover:text-blue-400 cursor-pointer" />
              <Linkedin className="h-5 w-5 text-gray-400 hover:text-blue-400 cursor-pointer" />
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/forms" className="text-gray-300 hover:text-white transition-colors">
                  Legal Forms
                </Link>
              </li>
              <li>
                <Link href="/caselaw" className="text-gray-300 hover:text-white transition-colors">
                  Case Law
                </Link>
              </li>
              <li>
                <Link href="/ask-ai" className="text-gray-300 hover:text-white transition-colors">
                  Ask AI
                </Link>
              </li>
              <li>
                <Link href="/document-analysis" className="text-gray-300 hover:text-white transition-colors">
                  Document Analysis
                </Link>
              </li>
              <li>
                <Link href="/my-portal" className="text-gray-300 hover:text-white transition-colors">
                  My Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Areas */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Legal Areas</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/forms?category=family" className="text-gray-300 hover:text-white transition-colors">
                  Family Law
                </Link>
              </li>
              <li>
                <Link href="/forms?category=civil" className="text-gray-300 hover:text-white transition-colors">
                  Civil Law
                </Link>
              </li>
              <li>
                <Link href="/forms?category=criminal" className="text-gray-300 hover:text-white transition-colors">
                  Criminal Law
                </Link>
              </li>
              <li>
                <Link href="/forms?category=probate" className="text-gray-300 hover:text-white transition-colors">
                  Probate
                </Link>
              </li>
              <li>
                <Link href="/forms?category=small-claims" className="text-gray-300 hover:text-white transition-colors">
                  Small Claims
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Contact</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-blue-400" />
                <span className="text-gray-300">support@utahjusticehub.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-blue-400" />
                <span className="text-gray-300">(801) 555-0123</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-blue-400" />
                <span className="text-gray-300">Salt Lake City, UT</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">© 2024 Utah Justice Hub. All rights reserved.</p>
            <div className="flex space-x-6 text-sm">
              <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-gray-400 hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link href="/accessibility" className="text-gray-400 hover:text-white transition-colors">
                Accessibility
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
