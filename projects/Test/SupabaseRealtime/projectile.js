class Projectile {
  constructor(x, y, velocityX, velocityY, ownerId, color) {
    this.x = x;
    this.y = y;
    this.velocityX = velocityX;
    this.velocityY = velocityY;
    this.ownerId = ownerId;
    this.id = Date.now();
    this.color = color;
    this.size = 10;
    this.lifetime = 100;
    this.timeSinceCalled = 0;
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
  }
}

class ProjectileManager {
  constructor() {
    this.internalProjectiles = [];
    this.externalProjectiles = [];
  }

  addInternalProjectile(x, y, velocityX, velocityY, ownerId, color) {
    this.internalProjectiles.push(new Projectile(x, y, velocityX, velocityY, ownerId, color));
  }

  addExternalProjectile(projectile) {
    this.externalProjectiles.push(projectile);
  }

  sendProjectileUpdate() {
    const message = []
    for (const projectile of this.internalProjectiles) {
      message.push({
        id: projectile.id,
        x: projectile.x,
        y: projectile.y,
        velocityX: projectile.velocityX,
        velocityY: projectile.velocityY,
        lifetime: projectile.lifetime,
        ownerId: projectile.ownerId,
        color: projectile.color,
      });
    }
    return message;
  }

  receiveProjectileUpdate(payload) {
    const existingProjectile = this.externalProjectiles.find(
      (p) => p.id === payload.id && p.owner === payload.owner
    );

    if (existingProjectile) {
      existingProjectile.x = payload.x;
      existingProjectile.y = payload.y;
      existingProjectile.velocityX = payload.velocityX;
      existingProjectile.velocityY = payload.velocityY;
      existingProjectile.lifetime = payload.lifetime;
      existingProjectile.color = payload.color;
    } else {
      const newProjectile = new Projectile(
        payload.x,
        payload.y,
        payload.velocityX,
        payload.velocityY,
        payload.owner
      );
      newProjectile.id = payload.id;
      newProjectile.lifetime = payload.lifetime;
      this.addExternalProjectile(newProjectile);
    }
  }

  updateProjectiles() {
    for (const projectile of this.internalProjectiles) {
      projectile.x += projectile.velocityX;
      projectile.y += projectile.velocityY;
      projectile.lifetime--;
    }
  }

  filterProjectiles() {
    this.internalProjectiles = this.internalProjectiles.filter(p => p.lifetime > 0);
    this.externalProjectiles = this.externalProjectiles.filter(p => p.lifetime > 0);
    this.externalProjectiles = this.externalProjectiles.filter(p => p.timeSinceCalled < 180);
    for (const projectile of this.externalProjectiles) {
      projectile.timeSinceCalled++;
    }
  }

  drawProjectiles(ctx) {
    for (const projectile of this.internalProjectiles) {
      projectile.draw(ctx);
    }
    for (const projectile of this.externalProjectiles) {
      projectile.draw(ctx);
    }
  }

  collisionDetection(player, channel) {
    if (player.dead) {return;}
    for (const projectile of this.internalProjectiles) {
      const dx = projectile.x - player.x;
      const dy = projectile.y - player.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < (projectile.size / 2 + player.size / 2)) {
        projectile.lifetime = 0;
        channel.send({


          type: "broadcast",
          event: "damage",
          payload: {
            target: player.name,
            damage: 1,
          },
        });
      }
    }
  }




}

export { Projectile, ProjectileManager };
