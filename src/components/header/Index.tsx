import './Index.css'
import { Navbar } from './Navbar/Index.tsx'
import logo from '../../assets/img/InfoTrânsitoLogo.png'

export function Header() {
    return (
        <div className='header'>
            <div className="header-content">
                <div className='title'>
                    <img
                        className="logo"
                        src={logo}
                        alt="Logo InfoTrânsito"
                    />
                    <div className='nameText'>
                        <h1 className='sitemTitle'>InfoTrânsito</h1>
                        <h3 className='sistemDescripton'>Reporte de Sinistros de Trânsito</h3>
                    </div>
                </div>
            </div>
            
            <Navbar />
        </div>
    )
}