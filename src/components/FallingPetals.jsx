import { useEffect, useState } from 'react'

const FallingPetals = () => {
    const [petals, setPetals] = useState([])

    useEffect(() => {
        const initialPetals = Array.from({ length: 40 }).map((_, i) => ({
            id: i,
            left: Math.random() * 100 + '%',
            animationDuration: Math.random() * 5 + 8 + 's', // Slower, more elegant (8-13s)
            animationDelay: Math.random() * 5 + 's',
            opacity: Math.random() * 0.6 + 0.2, // More subtle
            size: Math.random() * 12 + 8 + 'px', // Smaller, varying sizes
            rotation: Math.random() * 360 + 'deg',
            color: Math.random() > 0.6 ? '#fff' : '#ffb7b2' // Mix of white and sakura pink
        }))
        setPetals(initialPetals)
    }, [])

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-[1]">
            {petals.map((petal) => (
                <div
                    key={petal.id}
                    className="absolute top-[-20px] rounded-tl-xl rounded-br-xl animate-fall"
                    style={{
                        left: petal.left,
                        width: petal.size,
                        height: petal.size,
                        opacity: petal.opacity,
                        backgroundColor: petal.color,
                        transform: `rotate(${petal.rotation})`,
                        animation: `fall ${petal.animationDuration} linear infinite, sway 4s ease-in-out infinite alternate`,
                        animationDelay: `${petal.animationDelay}, 0s`,
                        boxShadow: '0 2px 5px rgba(0,0,0,0.05)' // Subtle shadow for depth
                    }}
                />
            ))}
        </div>
    )
}

export default FallingPetals
