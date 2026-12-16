import { _decorator, Component, Vec3 } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('LifterMotion')
export class LifterMotion extends Component {
    @property({ min: 0, step: 0.1, tooltip: '从初始位置向货叉方向行驶的单程距离' })
    distance = 3.6;

    @property({ min: 0.1, step: 0.1, tooltip: '前进并倒回原位所需的总秒数' })
    cycleSeconds = 7.2;

    @property({ min: 0, step: 0.1, tooltip: '场景开始后等待多少秒再出发' })
    startDelay = 0;

    private readonly _origin = new Vec3();
    private readonly _direction = new Vec3(0, -1, 0);
    private _elapsed = 0;

    start(): void {
        this.node.getPosition(this._origin);
        // The imported forklifts face local -Y. Keep the path on the warehouse floor.
        Vec3.transformQuat(this._direction, this._direction, this.node.rotation);
        this._direction.y = 0;
        this._direction.normalize();
        this._elapsed = -this.startDelay;
    }

    update(dt: number): void {
        this._elapsed += dt;
        if (this._elapsed <= 0) {
            return;
        }

        // Slow to a stop at each end and reverse without turning the forklift.
        const cycle = Math.max(0.1, this.cycleSeconds);
        this._elapsed %= cycle;
        const offset = this.distance * (1 - Math.cos(2 * Math.PI * this._elapsed / cycle)) * 0.5;
        this.node.setPosition(
            this._origin.x + this._direction.x * offset,
            this._origin.y,
            this._origin.z + this._direction.z * offset,
        );
    }
}
